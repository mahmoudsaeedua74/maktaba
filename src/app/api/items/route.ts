import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { connectDB, getMongoErrorMessage, getMongoUri } from "@/lib/mongodb";
import { isBlankHtml, sanitizeHtml } from "@/lib/sanitize";
import { isHttpUrl } from "@/lib/video";
import { LibraryItem, serializeItem } from "@/models/LibraryItem";

export async function GET() {
  try {
    if (!getMongoUri()) {
      return NextResponse.json({ error: "MONGODB_URI غير موجود" }, { status: 500 });
    }
    await connectDB();
    const items = await LibraryItem.find().sort({ createdAt: -1 });
    return NextResponse.json(items.map(serializeItem));
  } catch (error) {
    console.error("GET /api/items", error);
    return NextResponse.json({ error: getMongoErrorMessage(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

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
  const item = await LibraryItem.create({
    title,
    description,
    imageUrl,
    pdfUrl,
    videoUrl,
  });

  return NextResponse.json(serializeItem(item), { status: 201 });
}
