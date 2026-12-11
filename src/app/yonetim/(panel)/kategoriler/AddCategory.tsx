"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addCategory } from "../../actions";

export function AddCategory() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await addCategory(name);
        if (r.ok) {
          setName("");
          setErr("");
          router.refresh();
        } else setErr(r.error);
      }}
    >
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Yeni kategori adı (TR)" className="h-9 rounded-md border border-line px-3 text-sm" required />
      <button className="h-9 rounded-md bg-ink px-3 text-sm font-semibold text-white">Ekle</button>
      {err && <span className="text-sm text-red-700">{err}</span>}
    </form>
  );
}
