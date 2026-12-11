import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { isSupabase, list } from "@/lib/db";
import { logoutAction } from "../actions";
import { NavLinks } from "../_ui/NavLinks";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/yonetim/giris");
  const requests = await list("requests");
  const newCount = requests.filter((r) => r.durum === "yeni").length;
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[220px_1fr]">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between gap-3 p-4 lg:block">
          <Link href="/yonetim" className="block">
            <Image src="/images/brand/logo-koyu-zemin.png" alt="MAX-FİT" width={2538} height={513} className="h-7 w-auto" />
            <span className="mt-1 block text-[11px] tracking-widest text-white/50 uppercase">Yönetim</span>
          </Link>
        </div>
        <NavLinks newCount={newCount} />
        <div className="space-y-2 p-4 text-xs text-white/50 max-lg:hidden">
          <p>Veri: {isSupabase() ? "Supabase (canlı)" : "Yerel dosya (.data)"}</p>
          <a href="/tr" target="_blank" className="block text-white/80 hover:text-orange">Siteyi aç ↗</a>
          <form action={logoutAction}>
            <button className="text-white/80 hover:text-orange">Çıkış yap</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 bg-white px-4 py-6 lg:px-8">{children}</main>
    </div>
  );
}
