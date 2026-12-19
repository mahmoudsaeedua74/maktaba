import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { connectDB, getMongoErrorMessage, getMongoUri } from "@/lib/mongodb";
import { StoredFile } from "@/models/StoredFile";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const PDF_TYPES = new Set(["application/pdf"]);
const MAX_FILE_SIZE = 4 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    if (!getMongoUri()) {
      return NextResponse.json({ error: "MONGODB_URI غير موجود" }, { status: 500 });
    }

    const form = await request.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") || "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "الملف مطلوب" }, { status: 400 });
    }

    const isImage = kind === "image";
    const allowed = isImage ? IMAGE_TYPES : PDF_TYPES;

    if (!allowed.has(file.type)) {
      return NextResponse.json(
        { error: isImage ? "ارفع صورة فقط" : "ارفع ملف PDF فقط" },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "حجم الملف لازم يكون أقل من 4 ميجا" }, { status: 400 });
    }

    await connectDB();
    const stored = await StoredFile.create({
      filename: file.name || (isImage ? "image" : "file.pdf"),
      contentType: file.type,
      kind: isImage ? "image" : "pdf",
      data: Buffer.from(await file.arrayBuffer()),
    });

    return NextResponse.json({ url: `/api/files/${stored._id}` });
  } catch (error) {
    console.error("POST /api/upload", error);
    return NextResponse.json(
      { error: getMongoErrorMessage(error) || "فشل رفع الملف" },
      { status: 500 },
    );
  }
}
