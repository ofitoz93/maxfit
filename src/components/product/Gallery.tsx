"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: { src: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  const cur = images[i] ?? images[0];
  if (!cur) return <div className="product-stage aspect-square rounded-2xl" />;
  return (
    <div className="min-w-0">
      <div className="product-stage relative aspect-[4/5] overflow-hidden rounded-2xl border border-line sm:aspect-square">
        <Image src={cur.src} alt={cur.alt || name} fill preload sizes="(min-width:1024px) 560px, 100vw" className="object-contain p-8 sm:p-12" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Görseller">
          {images.map((im, k) => (
            <li key={im.src}>
              <button
                type="button"
                onClick={() => setI(k)}
                aria-label={im.alt || `${name} ${k + 1}`}
                aria-pressed={k === i}
                className={`product-stage relative block h-20 w-16 shrink-0 overflow-hidden rounded-md border-2 ${k === i ? "border-orange" : "border-transparent hover:border-line"}`}
              >
                <Image src={im.src} alt="" fill sizes="64px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
