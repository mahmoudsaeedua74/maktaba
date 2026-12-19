import { unlink } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { connectDB, getMongoUri } from "@/lib/mongodb";
import { isBlankHtml, sanitizeHtml } from "@/lib/sanitize";
import { isHttpUrl } from "@/lib/video";
import { LibraryItem, serializeItem } from "@/models/LibraryItem";

async function removeLocalFile(fileUrl: string) {
  if (!fileUrl.startsWith("/uploads/")) return;
  const filePath = path.join(process.cwd(), "public", fileUrl);
  try {
    await unlink(filePath);
  } catch {
    // File may already be gone.
  }
}

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  if (!getMongoUri()) {
    return NextResponse.json({ error: "MONGODB_URI غير موجود" }, { status: 500 });
  }
  await connectDB();
  const item = await LibraryItem.findById(id);
  if (!item) {
    return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
  }
  return NextResponse.json(serializeItem(item));
}

export async function PUT(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const body = await request.json();
  const title = String(body.title || "").trim();
  const description = sanitizeHtml(String(body.description || ""));
  const imageUrl = String(body.imageUrl || "").trim();
  const pdfUrl = String(body.pdfUrl || "").trim();
  const videoUrl = String(body.videoUrl || "").trim();

  if (!title) {
    return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });
  }

  if (isBlankHtml(description) && !imageUrl && !pdfUrl && !videoUrl) {
    return NextResponse.json(
      { error: "أضف وصفاً أو صورة أو ملف أو فيديو" },
      { status: 400 },
    );
  }

  if (videoUrl && !isHttpUrl(videoUrl)) {
    return NextResponse.json({ error: "رابط الفيديو غير صحيح" }, { status: 400 });
  }

  if (!getMongoUri()) {
    return NextResponse.json({ error: "MONGODB_URI غير موجود" }, { status: 500 });
  }

  await connectDB();
  const item = await LibraryItem.findById(id);
  if (!item) {
    return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
  }

  if (item.imageUrl && item.imageUrl !== imageUrl) {
    await removeLocalFile(item.imageUrl);
  }
  if (item.pdfUrl && item.pdfUrl !== pdfUrl) {
    await removeLocalFile(item.pdfUrl);
  }

  item.title = title;
  item.description = description;
  item.imageUrl = imageUrl;
  item.pdfUrl = pdfUrl;
  item.videoUrl = videoUrl;
  await item.save();

  return NextResponse.json(serializeItem(item));
}

export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!getMongoUri()) {
    return NextResponse.json({ error: "MONGODB_URI غير موجود" }, { status: 500 });
  }
  await connectDB();
  const item = await LibraryItem.findByIdAndDelete(id);
  if (!item) {
    return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
  }

  await removeLocalFile(item.imageUrl || "");
  await removeLocalFile(item.pdfUrl || "");

  return NextResponse.json({ ok: true });
}
