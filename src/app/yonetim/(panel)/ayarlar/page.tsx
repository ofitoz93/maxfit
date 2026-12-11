import { getSettings } from "@/lib/data";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "İletişim & İçerik" };

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">İletişim & İçerik</h1>
      <p className="mb-6 text-sm text-steel">Sitenin üst/alt bilgisinde, iletişim sayfasında, KVKK metninde ve kurumsal sayfalarda kullanılan bilgiler.</p>
      <SettingsForm initial={s} />
    </div>
  );
}
