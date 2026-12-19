import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const PDF_TYPES = new Set(["application/pdf"]);

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") || "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "الملف مطلوب" }, { status: 400 });
  }

  const isImage = kind === "image";
  const allowed = isImage ? IMAGE_TYPES : PDF_TYPES;
  const maxSize = isImage ? 5 * 1024 * 1024 : 15 * 1024 * 1024;

  if (!allowed.has(file.type)) {
    return NextResponse.json(
      { error: isImage ? "ارفع صورة فقط" : "ارفع ملف PDF فقط" },
      { status: 400 },
    );
  }

  if (file.size > maxSize) {
    return NextResponse.json({ error: "حجم الملف كبير" }, { status: 400 });
  }

  const ext = isImage
    ? file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : file.type === "image/gif"
          ? "gif"
          : "jpg"
    : "pdf";

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${filename}` });
}
