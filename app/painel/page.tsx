"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";

const PluggyConnect = dynamic(
  () => import("react-pluggy-connect").then((mod) => mod.PluggyConnect),
  { ssr: false }
);

type Account = {
  id: string;
  name: string;
  balance: number;
  type: string;
  subtype?: string;
  automaticInvestment?: number | null;
  autoIncludedInBalance?: boolean;
  bankName?: string;
  itemId?: string;
};

type Movement = {
  id: string;
  description: string;
  amount: number;
  date: string;
  accountName: string;
  accountType?: string;
  accountSubtype?: string;
  bankName?: string;
  itemId?: string;
};

type Projection = {
  days: number;
  balance: number;
};

type BankOption = {
  itemId: string;
  name: string;
  status: string;
};

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function isChecking(account: Account) {
  return account.type === "BANK" && account.subtype !== "SAVINGS_ACCOUNT";
}

function buildProjection(checking: Account[], list: Movement[]): Projection[] {
  if (checking.length === 0) return [];
  const cashNow = checking.reduce((sum, account) => sum + account.balance, 0);
  const bankMovements = list.filter(
    (item) => item.accountType === "BANK" && item.accountSubtype !== "SAVINGS_ACCOUNT"
  );
  let daily = 0;
  if (bankMovements.length > 1) {
    const times = bankMovements.map((item) => new Date(item.date).getTime());
    const spanDays = Math.max(
      1,
      Math.round((Math.max(...times) - Math.min(...times)) / 86400000)
    );
    const net = bankMovements.reduce((sum, item) => sum + item.amount, 0);
    daily = net / spanDays;
  }
  return [7, 14, 30].map((days) => ({
    days,
    balance: cashNow + daily * days,
  }));
}

function cashReading(checking: Account[], nextProjection: Projection[]) {
  const cashNow = checking.reduce((sum, account) => sum + account.balance, 0);
  const inSevenDays = nextProjection.find((item) => item.days === 7);
  if (!inSevenDays) return "";
  const daily = (inSevenDays.balance - cashNow) / 7;
  const value = money(Math.abs(daily));
  if (daily > 1) return `O caixa selecionado sobe cerca de ${value} por dia.`;
  if (daily < -1) return `O caixa selecionado cai cerca de ${value} por dia.`;
  return "O caixa selecionado está estável.";
}

function bankWarning(status: string) {
  if (status === "LOGIN_ERROR") return "O banco recusou a conexão. Conecte de novo.";
  if (status === "WAITING_USER_INPUT") return "O banco pediu uma confirmação. Conecte de novo.";
  if (status === "OUTDATED") return "O banco não atualizou. Clique em Atualizar.";
  if (status === "UPDATING") return "O banco está atualizando. Os números podem mudar em instantes.";
  if (status === "ERRO") return "Não foi possível confirmar se o banco respondeu.";
  return "";
}

function labelBanks(list: BankOption[]) {
  const counts = new Map<string, number>();
  for (const bank of list) counts.set(bank.name, (counts.get(bank.name) ?? 0) + 1);
  const seen = new Map<string, number>();
  return list.map((bank) => {
    if ((counts.get(bank.name) ?? 0) < 2) return bank;
    const next = (seen.get(bank.name) ?? 0) + 1;
    seen.set(bank.name, next);
    return { ...bank, name: `${bank.name} ${next}` };
  });
}

export default function Painel() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [banks, setBanks] = useState<BankOption[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [connectToken, setConnectToken] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [shown, setShown] = useState<number | "todas">(10);
  const [updatedAt, setUpdatedAt] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [error, setError] = useState("");
  const [savedCash, setSavedCash] = useState<number | null>(null);

  async function saveConnection(currentUserId: string, nextItemId: string) {
    const supabase = createClient();
    const { error: saveError } = await supabase.from("bank_connections").upsert(
      { user_id: currentUserId, item_id: nextItemId },
      { onConflict: "user_id,item_id" }
    );
    if (saveError) setError(saveError.message);
  }

  async function saveSnapshot(
    currentUserId: string,
    nextItemId: string,
    nextAccounts: Account[],
    status: string
  ) {
    const cash = nextAccounts.filter(isChecking).reduce((sum, account) => sum + account.balance, 0);
    const cards = nextAccounts.filter((account) => account.type === "CREDIT");
    const card = cards.reduce((sum, account) => sum + Math.abs(account.balance), 0);
    const supabase = createClient();
    const { error: saveError } = await supabase.from("cash_snapshots").insert({
      user_id: currentUserId,
      item_id: nextItemId,
      cash_balance: cash,
      card_balance: cards.length > 0 ? card : null,
      item_status: status,
    });
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setSavedAt(new Date().toISOString());
  }

  async function loadBanks(ids: string[], currentUserId = "", shouldSave = false) {
    const nextAccounts: Account[] = [];
    const nextMovements: Movement[] = [];
    const nextBanks: BankOption[] = [];
    const problems: string[] = [];
    let newest = "";

    for (const id of ids) {
      const response = await fetch(`/api/pluggy/transactions?itemId=${id}`);
      const data = await response.json();
      if (!response.ok) {
        problems.push(data.error ?? "Não foi possível ler um dos bancos.");
        continue;
      }
      const bankName = String(data.bankName ?? "Banco");
      const status = String(data.itemStatus ?? "");
      nextBanks.push({ itemId: id, name: bankName, status });
      if (data.updatedAt && String(data.updatedAt) > newest) newest = String(data.updatedAt);
      const accountsForItem = (data.accounts ?? []).map((account: Account) => ({
        ...account,
        bankName,
        itemId: id,
      }));
      nextAccounts.push(...accountsForItem);
      nextMovements.push(
        ...(data.transactions ?? []).map((movement: Movement) => ({
          ...movement,
          bankName,
          itemId: id,
        }))
      );
      if (shouldSave && currentUserId) {
        await saveSnapshot(currentUserId, id, accountsForItem, status);
      }
    }

    if (nextAccounts.length === 0 && problems.length > 0) {
      setError(problems[0]);
      return;
    }

    nextMovements.sort((a, b) => b.date.localeCompare(a.date));
    const labeled = labelBanks(nextBanks);
    setAccounts(nextAccounts);
    setMovements(nextMovements);
    setBanks(labeled);
    setUpdatedAt(newest);
    setError(problems.join(" "));
    setSelected((current) => {
      const available = labeled.map((bank) => bank.itemId);
      if (current.length === 0) return available;
      const kept = current.filter((id) => available.includes(id));
      const added = available.filter((id) => !current.includes(id));
      return [...kept, ...added];
    });
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.push("/entrar");
        return;
      }
      setEmail(data.user.email ?? "");
      setUserId(data.user.id);

      const { data: snaps } = await supabase
        .from("cash_snapshots")
        .select("created_at, cash_balance, item_id")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(100);
      const latest = new Map<string, { created_at: string; cash_balance: number }>();
      for (const snap of snaps ?? []) {
        if (!latest.has(snap.item_id)) latest.set(snap.item_id, snap);
      }
      if (latest.size > 0) {
        const values = [...latest.values()];
        setSavedCash(values.reduce((sum, snap) => sum + Number(snap.cash_balance), 0));
        setSavedAt(values.map((snap) => snap.created_at).sort().at(-1) ?? "");
      }

      const { data: rows, error: readError } = await supabase
        .from("bank_connections")
        .select("item_id")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: true });

      if (readError) {
        setError(readError.message);
        return;
      }

      let ids = (rows ?? []).map((row) => row.item_id).filter(Boolean);
      if (ids.length === 0) {
        const old = localStorage.getItem("vero_item_id");
        if (old) ids = [old];
      }
      if (ids.length > 0) {
        setItemIds(ids);
        await loadBanks(ids, data.user.id, true);
      }
    });
  }, [router]);

  useEffect(() => {
    if (itemIds.length === 0) return;
    const timer = window.setInterval(() => {
      loadBanks(itemIds);
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [itemIds]);

  async function connectBank() {
    setError("");
    const response = await fetch("/api/pluggy/connect-token", { method: "POST" });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Não foi possível abrir a conexão.");
      return;
    }
    setConnectToken(data.accessToken);
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function toggleBank(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  const visibleAccounts =
    banks.length === 0 ? accounts : accounts.filter((account) => selected.includes(account.itemId ?? ""));
  const visibleMovements =
    banks.length === 0 ? movements : movements.filter((movement) => selected.includes(movement.itemId ?? ""));
  const cashAccounts = visibleAccounts.filter(isChecking);
  const savingsAccounts = visibleAccounts.filter((account) => account.subtype === "SAVINGS_ACCOUNT");
  const automaticAccounts = visibleAccounts.filter(
    (account) => account.automaticInvestment !== null && account.automaticInvestment !== undefined
  );
  const cardAccounts = visibleAccounts.filter((account) => account.type === "CREDIT");
  const cashTotal = cashAccounts.reduce((sum, account) => sum + account.balance, 0);
  const projection = buildProjection(cashAccounts, visibleMovements);
  const reading = cashReading(cashAccounts, projection);
  const listed = shown === "todas" ? visibleMovements : visibleMovements.slice(0, shown);

  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-10 text-[#14201a]">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-neutral-500">{email}</p>
        <button onClick={logout} className="text-sm text-neutral-500">
          Sair
        </button>
      </div>

      <section className="mx-auto mt-16 max-w-3xl rounded-3xl border border-black/5 bg-white p-10">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">Caixa</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {cashAccounts.length > 0
            ? money(cashTotal)
            : banks.length > 0 && selected.length === 0
              ? "Selecione ao menos um banco."
              : savedCash !== null
                ? money(savedCash)
                : "Seu caixa ainda não está conectado."}
        </h1>
        <p className="mt-4 text-neutral-500">
          Este saldo soma as contas correntes dos bancos marcados. Poupança, aplicação automática e cartão ficam à parte e não entram na projeção.
        </p>
        {banks.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <button
              type="button"
              onClick={() => setSelected(banks.map((bank) => bank.itemId))}
              className={`rounded-full px-3 py-1 ${
                selected.length === banks.length
                  ? "bg-emerald-400 text-[#14201a]"
                  : "bg-[#f6f5f1] text-neutral-500"
              }`}
            >
              Todos
            </button>
            {banks.map((bank) => (
              <button
                key={bank.itemId}
                type="button"
                onClick={() => toggleBank(bank.itemId)}
                className={`rounded-full px-3 py-1 ${
                  selected.includes(bank.itemId)
                    ? "bg-emerald-400 text-[#14201a]"
                    : "bg-[#f6f5f1] text-neutral-500"
                }`}
              >
                {bank.name}
              </button>
            ))}
          </div>
        ) : null}
        {updatedAt ? (
          <p className="mt-4 text-sm text-neutral-500">
            Atualizado em {new Date(updatedAt).toLocaleString("pt-BR")}. A página confere o banco a cada 5 minutos.
          </p>
        ) : null}
        {savedAt ? (
          <p className="mt-1 text-sm text-neutral-500">
            Leitura gravada em {new Date(savedAt).toLocaleString("pt-BR")}. Com o site fechado, uma nova leitura é gravada todo dia às 8h.
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={connectBank}
            className="rounded-full bg-emerald-400 px-6 py-3 font-medium text-[#14201a]"
          >
            Conectar banco de teste
          </button>
          {itemIds.length > 0 ? (
            <button
              onClick={() => loadBanks(itemIds, userId, true)}
              className="rounded-full border border-black/10 px-6 py-3 font-medium"
            >
              Atualizar
            </button>
          ) : null}
        </div>
        {banks.map((bank) => {
          const text = bankWarning(bank.status);
          return text ? (
            <p key={bank.itemId} className="mt-4 text-sm text-amber-700">
              {bank.name}: {text}
            </p>
          ) : null;
        })}
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        {error && savedCash !== null && cashAccounts.length === 0 ? (
          <p className="mt-2 text-sm text-amber-700">
            O banco não respondeu. O valor acima é a última leitura gravada.
          </p>
        ) : null}

        <div className="mt-8 space-y-3">
          {cashAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
            >
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-neutral-500">{account.bankName} · Conta corrente</p>
              </div>
              <p>{money(account.balance)}</p>
            </div>
          ))}
          {savingsAccounts.length > 0 ? (
            savingsAccounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
              >
                <div>
                  <p>{account.name}</p>
                  <p className="text-sm text-neutral-500">
                    {account.bankName} · Poupança. Não entra no caixa nem na projeção.
                  </p>
                </div>
                <p>{money(account.balance)}</p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-black/5 px-4 py-3">
              <p>Poupança</p>
              <p className="text-sm text-neutral-500">Não veio nos bancos marcados.</p>
            </div>
          )}
          {automaticAccounts.length > 0 ? (
            automaticAccounts.map((account) => (
              <div
                key={`${account.id}-auto`}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
              >
                <div>
                  <p>{account.name}</p>
                  <p className="text-sm text-neutral-500">
                    {account.bankName} ·{" "}
                    {account.autoIncludedInBalance
                      ? "Aplicação automática. Já está dentro do saldo da conta. Não some de novo."
                      : "Aplicação automática. Não entra no saldo da conta nem na projeção."}
                  </p>
                </div>
                <p>{money(account.automaticInvestment ?? 0)}</p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-black/5 px-4 py-3">
              <p>Aplicação automática</p>
              <p className="text-sm text-neutral-500">Não veio nos bancos marcados.</p>
            </div>
          )}
          {cardAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
            >
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-neutral-500">{account.bankName} · Fatura em aberto</p>
              </div>
              <p className="text-red-600">{money(Math.abs(account.balance))}</p>
            </div>
          ))}
        </div>

        {projection.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-lg font-medium">Projeção de caixa</h2>
            <p className="mt-2 text-sm text-neutral-500">
              Se o ritmo recente das contas correntes marcadas continuar. Cartão, poupança e aplicação automática não entram.
            </p>
            {reading ? <p className="mt-3 text-emerald-700">{reading}</p> : null}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {projection.map((item) => (
                <div key={item.days} className="rounded-2xl border border-black/5 px-4 py-3">
                  <p className="text-sm text-neutral-500">Em {item.days} dias</p>
                  <p className="mt-1 text-lg">{money(item.balance)}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {visibleMovements.length > 0 ? (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-medium">Últimas movimentações</h2>
              <div className="flex gap-2 text-sm">
                {[10, 30, 50].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setShown(count)}
                    className={`rounded-full px-3 py-1 ${
                      shown === count ? "bg-emerald-400 text-[#14201a]" : "bg-[#f6f5f1] text-neutral-500"
                    }`}
                  >
                    {count}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShown("todas")}
                  className={`rounded-full px-3 py-1 ${
                    shown === "todas" ? "bg-emerald-400 text-[#14201a]" : "bg-[#f6f5f1] text-neutral-500"
                  }`}
                >
                  Todas
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {listed.map((movement) => (
                <div key={movement.id} className="flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p>{movement.description}</p>
                    <p className="text-neutral-500">
                      {new Date(movement.date).toLocaleDateString("pt-BR")} · {movement.bankName} · {movement.accountName}
                    </p>
                  </div>
                  <p className={movement.amount < 0 ? "text-red-600" : "text-emerald-700"}>
                    {money(movement.amount)}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              Mostrando {listed.length} de {visibleMovements.length}. O banco envia no máximo cerca de 12 meses.
            </p>
          </div>
        ) : null}
      </section>

      {connectToken ? (
        <PluggyConnect
          connectToken={connectToken}
          includeSandbox
          onSuccess={async ({ item }) => {
            const next = itemIds.includes(item.id) ? itemIds : [...itemIds, item.id];
            localStorage.setItem("vero_item_id", item.id);
            setItemIds(next);
            if (userId) await saveConnection(userId, item.id);
            setConnectToken("");
            await loadBanks(next, userId, true);
          }}
          onError={() => {
            setError("A conexão com o banco falhou.");
            setConnectToken("");
          }}
          onClose={() => setConnectToken("")}
        />
      ) : null}
    </main>
  );
}