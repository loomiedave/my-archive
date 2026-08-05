import { AccountBalanceCard } from "@/components/AccountBalanceCard";
import Nav from "@/components/nav";
import PageLoader from "@/components/PageLoader";
import { AccountProvider } from "@/lib/context/AccountContext";
import { AccountGate } from "@/components/AccountGate";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function AuthCheck({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/auth/login");
  return <>{children}</>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <AuthCheck>
        <AccountProvider>
        <AccountGate>
        <Nav />
            {children}
          </AccountGate>
        </AccountProvider>
      </AuthCheck>
    </Suspense>
  );
}
