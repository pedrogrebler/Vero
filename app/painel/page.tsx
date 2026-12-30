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
};

type Movement = {
  id: string;
  description: string;
  amount: number;
  date: string;
  accountName: string;
};

type Projection = {
  days: number;
  balance: number;
};

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function cashReading(accounts: Account[], projection: Projection[]) {
  const cashNow = accounts
    .filter((account) => account.type === "BANK")
    .reduce((sum, account) => sum + account.balance, 0);
  const inSevenDays = projection.find((item) => item.days === 7);
  if (!inSevenDays) return "";

  const daily = (inSevenDays.balance - cashNow) / 7;
  const value = money(Math.abs(daily));

  if (daily > 1) return `Seu caixa de teste sobe cerca de ${value} por dia.`;
  if (daily < -1) return `Seu caixa de teste cai cerca de ${value} por dia.`;
  return "Seu caixa de teste está estável.";
}

function bankWarning(status: string) {
  if (status === "LOGIN_ERROR") return "O banco recusou a conexão. Conecte de novo.";
  if (status === "WAITING_USER_INPUT") return "O banco pediu uma confirmação. Conecte de novo.";
  if (status === "OUTDATED") return "O banco não atualizou. Clique em Atualizar.";
  if (status === "UPDATING") return "O banco está atualizando. Os números podem mudar em instantes.";
  if (status === "ERRO") return "Não foi possível confirmar se o banco respondeu.";
  return "";
}

export default function Painel() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [itemId, setItemId] = useState("");
  const [connectToken, setConnectToken] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [shown, setShown] = useState<number | "todas">(10);
  const [projection, setProjection] = useState<Projection[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [itemStatus, setItemStatus] = useState("");
  const [error, setError] = useState("");
  const [savedCash, setSavedCash] = useState<number | null>(null);

  async function saveConnection(currentUserId: string, nextItemId: string) {
    const supabase = createClient();
    const { error: saveError } = await supabase.from("bank_connections").upsert(
      { user_id: currentUserId, item_id: nextItemId },
      { onConflict: "user_id,item_id" }
    );
    if (saveError) {
      setError(saveError.message);
    }
  }

  async function saveSnapshot(
    currentUserId: string,
    nextItemId: string,
    nextAccounts: Account[],
    status: string
  ) {
    const cash = nextAccounts
  .filter((account) => account.type === "BANK" && account.subtype !== "SAVINGS_ACCOUNT")
  .reduce((sum, account) => sum + account.balance, 0);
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

  async function loadBank(nextItemId: string, currentUserId = "", shouldSave = false) {
    const response = await fetch(`/api/pluggy/transactions?itemId=${nextItemId}`);
    const data = await response.json();
    const status = data.itemStatus ?? "";
    setItemStatus(status);
    setUpdatedAt(data.updatedAt ?? "");
    if (!response.ok) {
      setError(data.error ?? "Não foi possível ler o banco.");
      return;
    }
    setError("");
    const nextAccounts = data.accounts ?? [];
    setAccounts(nextAccounts);
    setMovements(data.transactions ?? []);
    setProjection(data.projection ?? []);
    if (shouldSave && currentUserId) {
      await saveSnapshot(currentUserId, nextItemId, nextAccounts, status);
    }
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
        .select("created_at, cash_balance")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (snaps?.[0]?.created_at) {
  setSavedAt(snaps[0].created_at);
  setSavedCash(Number(snaps[0].cash_balance));
}

      const { data: rows, error: readError } = await supabase
        .from("bank_connections")
        .select("item_id")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (readError) {
        setError(readError.message);
        return;
      }

      const savedItemId = rows?.[0]?.item_id ?? localStorage.getItem("vero_item_id");
      if (savedItemId) {
        localStorage.setItem("vero_item_id", savedItemId);
        setItemId(savedItemId);
        if (!rows?.[0]?.item_id) {
          await saveConnection(data.user.id, savedItemId);
        }
        await loadBank(savedItemId, data.user.id, true);
      }
    });
  }, [router]);

  useEffect(() => {
    if (!itemId) return;
    const timer = window.setInterval(() => {
      loadBank(itemId);
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [itemId]);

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

  const cashAccounts = accounts.filter(
  (account) => account.type === "BANK" && account.subtype !== "SAVINGS_ACCOUNT"
);
const savingsAccounts = accounts.filter((account) => account.subtype === "SAVINGS_ACCOUNT");
const automaticAccounts = accounts.filter(
  (account) => account.automaticInvestment !== null && account.automaticInvestment !== undefined
);
const cardAccounts = accounts.filter((account) => account.type === "CREDIT");
  const cashTotal = cashAccounts.reduce((sum, account) => sum + account.balance, 0);
  const reading = cashReading(accounts, projection);
  const warning = bankWarning(itemStatus);

  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-10 text-[#14201a]">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-neutral-500">{email}</p>
        <button onClick={logout} className="text-sm text-neutral-500">
          Sair
        </button>
      </div>

      <section className="mx-auto mt-16 max-w-3xl rounded-3xl border border-black/5 bg-white p-10">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
          Caixa
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {cashAccounts.length > 0
        ? money(cashTotal)
        : savedCash !== null
        ? money(savedCash)
        : "Seu caixa ainda não está conectado."}
        </h1>
        <p className="mt-4 text-neutral-500">
          Este saldo é só da conta corrente. Poupança, aplicação automática e cartão aparecem à parte e não entram na projeção.
        </p>
        {updatedAt ? (
          <p className="mt-2 text-sm text-neutral-500">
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
          {itemId ? (
            <button
              onClick={() => loadBank(itemId, userId, true)}
              className="rounded-full border border-black/10 px-6 py-3 font-medium"
            >
              Atualizar
            </button>
          ) : null}
        </div>
        {warning ? <p className="mt-4 text-sm text-amber-700">{warning}</p> : null}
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
                <p className="text-sm text-neutral-500">Conta corrente</p>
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
        <p className="text-sm text-neutral-500">Poupança. Não entra no caixa nem na projeção.</p>
      </div>
      <p>{money(account.balance)}</p>
    </div>
  ))
) : (
  <div className="rounded-2xl border border-black/5 px-4 py-3">
    <p>Poupança</p>
    <p className="text-sm text-neutral-500">Não veio nesta conexão.</p>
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
    <p className="text-sm text-neutral-500">Não veio nesta conexão.</p>
  </div>
)}
{cardAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
            >
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-neutral-500">Fatura em aberto</p>
              </div>
              <p className="text-red-600">{money(Math.abs(account.balance))}</p>
            </div>
          ))}
        </div>

        {projection.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-lg font-medium">Projeção de caixa</h2>
            <p className="mt-2 text-sm text-neutral-500">
              Se o ritmo recente da conta corrente continuar. O cartão não entra nesta conta.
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

        {movements.length > 0 ? (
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
              shown === count ? "bg-emerald-400 text-[#14201a]" : "bg-white text-neutral-500"
            }`}
          >
            {count}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShown("todas")}
          className={`rounded-full px-3 py-1 ${
            shown === "todas" ? "bg-emerald-400 text-[#14201a]" : "bg-white text-neutral-500"
          }`}
        >
          Todas
        </button>
      </div>
    </div>
    <div className="mt-4 space-y-3">
      {(shown === "todas" ? movements : movements.slice(0, shown)).map((movement) => (
        <div key={movement.id} className="flex items-center justify-between gap-4 text-sm">
          <div>
            <p>{movement.description}</p>
            <p className="text-neutral-500">
              {new Date(movement.date).toLocaleDateString("pt-BR")} · {movement.accountName}
            </p>
          </div>
          <p className={movement.amount < 0 ? "text-red-600" : "text-emerald-700"}>
            {money(movement.amount)}
          </p>
        </div>
      ))}
    </div>
    <p className="mt-3 text-xs text-neutral-500">
      Mostrando {shown === "todas" ? movements.length : Math.min(shown, movements.length)} de {movements.length}. O banco envia no máximo cerca de 12 meses.
    </p>
  </div>
) : null}
      </section>

      {connectToken ? (
        <PluggyConnect
          connectToken={connectToken}
          includeSandbox
          onSuccess={({ item }) => {
            localStorage.setItem("vero_item_id", item.id);
            setItemId(item.id);
            setConnectToken("");
            if (userId) {
              saveConnection(userId, item.id);
            }
            loadBank(item.id, userId, true);
          }}
          onClose={() => setConnectToken("")}
        />
      ) : null}
    </main>
  );
}