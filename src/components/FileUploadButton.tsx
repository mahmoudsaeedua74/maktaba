"use client";

import { useRef, useState } from "react";
import { FileText, ImagePlus, LoaderCircle, X } from "lucide-react";

type Props = {
  label: string;
  hint: string;
  accept: string;
  kind: "image" | "pdf";
  value: string;
  preview?: boolean;
  onUploaded: (url: string) => void;
  onClear: () => void;
  onError: (message: string) => void;
  uploadFile: (file: File, kind: "image" | "pdf") => Promise<string>;
};

export default function FileUploadButton({
  label,
  hint,
  accept,
  kind,
  value,
  preview,
  onUploaded,
  onClear,
  onError,
  uploadFile,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const Icon = kind === "image" ? ImagePlus : FileText;

  async function handleChange(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, kind);
      onUploaded(url);
    } catch (error) {
      onError(error instanceof Error ? error.message : "فشل رفع الملف");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-black">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => handleChange(event.target.files?.[0])}
      />

      {value ? (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={label} className="h-40 w-full object-cover" />
          ) : (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-black">
              <FileText className="h-5 w-5" />
              تم رفع ملف PDF
            </div>
          )}
          <div className="flex items-center justify-between border-t border-black/10 px-3 py-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer text-sm font-medium text-black"
            >
              تغيير الملف
            </button>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex cursor-pointer items-center gap-1 text-sm text-black"
            >
              <X className="h-4 w-4" />
              حذف
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-black/30 bg-white px-4 py-8 text-center transition-colors hover:border-black hover:bg-neutral-50 disabled:opacity-60"
        >
          {uploading ? (
            <LoaderCircle className="h-6 w-6 animate-spin text-black" />
          ) : (
            <Icon className="h-6 w-6 text-black" />
          )}
          <span className="text-sm font-semibold text-black">
            {uploading ? "جاري الرفع..." : `اختيار ${label}`}
          </span>
          <span className="text-xs text-neutral-500">{hint}</span>
        </button>
      )}
    </div>
  );
}
