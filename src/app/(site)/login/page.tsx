import { Suspense } from "react";
import { LoginForm } from "@/components/auth-forms";
export const metadata = { title: "Log in" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<LoginForm />}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}
