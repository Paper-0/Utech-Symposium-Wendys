import { Suspense } from "react";
import { LoginForm } from "@/components/auth-forms";
export const metadata = { title: "Log in · Wendy's Jamaica (concept)" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next, demo } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : ""} demo={typeof demo === "string" ? demo : ""} />;
}

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<LoginForm />}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}
