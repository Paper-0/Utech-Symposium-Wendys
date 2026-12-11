import { Suspense } from "react";
import { LoginForm } from "@/components/auth-forms";
export const metadata = { title: "Log in · Wendy's Jamaica (concept)" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<LoginForm />}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}
