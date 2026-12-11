import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Giriş" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/yonetim");
  return (
    <main className="grid min-h-screen place-items-center bg-ink p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <Image src="/images/brand/logo-baslik.png" alt="MAX-FİT" width={2538} height={513} className="mx-auto h-9 w-auto" />
        <h1 className="mt-6 mb-5 text-center text-lg font-bold">Yönetim Paneli</h1>
        <LoginForm />
      </div>
    </main>
  );
}
