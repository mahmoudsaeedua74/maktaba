"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import FileUploadButton from "@/components/FileUploadButton";
import RichTextEditor from "@/components/RichTextEditor";
import type { LibraryItem } from "@/lib/types";

type FormState = {
  title: string;
  description: string;
  imageUrl: string;
  pdfUrl: string;
  videoUrl: string;
};

const emptyForm: FormState = {
  title: "",
  description: "",
  imageUrl: "",
  pdfUrl: "",
  videoUrl: "",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  const title = useMemo(
    () => (editingId ? "تعديل عنصر" : "إضافة عنصر جديد"),
    [editingId],
  );

  async function loadItems() {
    try {
      const response = await fetch("/api/items");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "تعذر تحميل المحتوى. تأكد من رابط MongoDB.");
        setItems([]);
        setLoading(false);
        return;
      }
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch {
      setError("تعذر تحميل المحتوى. تأكد من رابط MongoDB.");
      setItems([]);
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setEditorKey((value) => value + 1);
    setShowForm(true);
    setError("");
  }

  function openEdit(item: LibraryItem) {
    setEditingId(item._id);
    setForm({
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl,
      pdfUrl: item.pdfUrl,
      videoUrl: item.videoUrl,
    });
    setEditorKey((value) => value + 1);
    setShowForm(true);
    setError("");
  }

  async function uploadFile(file: File, kind: "image" | "pdf") {
    const data = new FormData();
    data.append("file", file);
    data.append("kind", kind);
    const response = await fetch("/api/upload", { method: "POST", body: data });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "فشل رفع الملف");
    return result.url as string;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(editingId ? `/api/items/${editingId}` : "/api/items", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      setSaving(false);

      if (!response.ok) {
        setError(result.error || "تعذر الحفظ");
        return;
      }
    } catch {
      setSaving(false);
      setError("تعذر الحفظ. تأكد من رابط MongoDB.");
      return;
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    await loadItems();
  }

  async function onDelete(id: string) {
    if (!window.confirm("هل تريد حذف هذا العنصر؟")) return;
    const response = await fetch(`/api/items/${id}`, { method: "DELETE" });
    if (response.ok) {
      await loadItems();
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8 md:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-black">لوحة الأدمن</p>
          <h1 className="text-3xl font-bold">إدارة المكتبة</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            إضافة
          </button>
          <button
            type="button"
            onClick={logout}
            className="cursor-pointer rounded-full border border-black px-4 py-2 text-sm text-black"
          >
            خروج
          </button>
        </div>
      </div>

      {error && !showForm ? (
        <p className="mb-4 text-sm text-black">{error}</p>
      ) : null}

      {showForm ? (
        <form
          onSubmit={onSubmit}
          className="mb-8 space-y-4 rounded-3xl border border-black/10 bg-white p-5 md:p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{title}</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full p-2 hover:bg-neutral-100"
              aria-label="إغلاق"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">العنوان</span>
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-black outline-none focus:border-black"
              required
            />
          </label>

          <div className="space-y-2">
            <span className="text-sm font-medium">الوصف</span>
            <RichTextEditor
              key={editorKey}
              value={form.description}
              onChange={(description) => setForm((current) => ({ ...current, description }))}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FileUploadButton
              label="صورة"
              hint="PNG أو JPG بحد أقصى 4 ميجا"
              accept="image/png,image/jpeg,image/webp,image/gif"
              kind="image"
              value={form.imageUrl}
              preview
              uploadFile={uploadFile}
              onUploaded={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))}
              onClear={() => setForm((current) => ({ ...current, imageUrl: "" }))}
              onError={setError}
            />
            <FileUploadButton
              label="ملف PDF"
              hint="ملف PDF بحد أقصى 4 ميجا"
              accept="application/pdf"
              kind="pdf"
              value={form.pdfUrl}
              uploadFile={uploadFile}
              onUploaded={(pdfUrl) => setForm((current) => ({ ...current, pdfUrl }))}
              onClear={() => setForm((current) => ({ ...current, pdfUrl: "" }))}
              onError={setError}
            />
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">رابط فيديو</span>
            <input
              value={form.videoUrl}
              onChange={(event) => setForm({ ...form, videoUrl: event.target.value })}
              className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-black outline-none focus:border-black"
              placeholder="https://www.youtube.com/watch?v=..."
              dir="ltr"
            />
          </label>

          {error ? <p className="text-sm text-black">{error}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-2xl bg-black px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {saving ? "جاري الحفظ..." : "حفظ"}
          </button>
        </form>
      ) : null}

      {loading ? (
        <p className="text-neutral-500">جاري التحميل...</p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-black/10 bg-white px-6 py-16 text-center text-neutral-500">
          لا يوجد محتوى بعد. اضغط إضافة لتبدأ.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-3xl border border-black/10 bg-white px-5 py-4"
            >
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-neutral-500">
                  {[item.imageUrl && "صورة", item.pdfUrl && "PDF", item.videoUrl && "فيديو"]
                    .filter(Boolean)
                    .join(" · ") || "وصف فقط"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-full border border-black/15 p-2 hover:bg-neutral-100"
                  aria-label="تعديل"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item._id)}
                  className="rounded-full border border-black/15 p-2 text-black hover:bg-neutral-100"
                  aria-label="حذف"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
