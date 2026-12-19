"use client";

import { useState } from "react";
import { ChevronDown, FileText, PlayCircle } from "lucide-react";
import type { LibraryItem } from "@/lib/types";
import { getVideoEmbedUrl } from "@/lib/video";

export default function LibraryAccordion({ items }: { items: LibraryItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?._id ?? null);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center text-[var(--muted)]">
        المكتبة فارغة حالياً. سيتم إضافة المحتوى قريباً.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const open = openId === item._id;
        const embedUrl = item.videoUrl ? getVideoEmbedUrl(item.videoUrl) : null;

        return (
          <article
            key={item._id}
            className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--card)] shadow-[0_10px_30px_rgba(31,41,51,0.04)]"
          >
            <button
              type="button"
              onClick={() => setOpenId(open ? null : item._id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-right transition-colors hover:bg-[#f8f4ec] md:px-6"
              aria-expanded={open}
            >
              <span className="text-lg font-semibold md:text-xl">{item.title}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--accent)] transition-transform duration-200 ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>

            {open ? (
              <div className="space-y-5 border-t border-[var(--line)] px-5 py-5 md:px-6">
                {item.description ? (
                  <div
                    className="prose-library"
                    dangerouslySetInnerHTML={{ __html: item.description }}
                  />
                ) : null}

                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="max-h-[420px] w-full rounded-2xl object-cover"
                  />
                ) : null}

                {embedUrl ? (
                  <div className="overflow-hidden rounded-2xl bg-black">
                    <iframe
                      src={embedUrl}
                      title={item.title}
                      className="aspect-video w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : item.videoUrl ? (
                  <a
                    href={item.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#eef7f3] px-4 py-2 text-sm font-medium text-[var(--accent)]"
                  >
                    <PlayCircle className="h-4 w-4" />
                    مشاهدة الفيديو
                  </a>
                ) : null}

                {item.pdfUrl ? (
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium hover:bg-[#f8f4ec]"
                  >
                    <FileText className="h-4 w-4 text-[var(--accent)]" />
                    فتح ملف PDF
                  </a>
                ) : null}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
