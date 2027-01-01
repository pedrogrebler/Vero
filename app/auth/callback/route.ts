import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const plano = url.searchParams.get("plano");

  if (!code) return NextResponse.redirect(new URL("/entrar", url.origin));

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/entrar", url.origin));

  if (plano === "pro" || plano === "essencial") {
    await supabase.auth.updateUser({ data: { plan: plano } });
  } else {
    const { data } = await supabase.auth.getUser();
    if (data.user && !data.user.user_metadata?.plan) {
      await supabase.auth.updateUser({ data: { plan: "essencial" } });
    }
  }

  return NextResponse.redirect(new URL("/painel", url.origin));
}