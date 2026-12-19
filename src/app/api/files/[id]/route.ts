import { NextResponse } from "next/server";
import { connectDB, getMongoUri } from "@/lib/mongodb";
import { StoredFile } from "@/models/StoredFile";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;

  if (!getMongoUri()) {
    return NextResponse.json({ error: "الملف غير موجود" }, { status: 404 });
  }

  await connectDB();
  const file = await StoredFile.findById(id);
  if (!file) {
    return NextResponse.json({ error: "الملف غير موجود" }, { status: 404 });
  }

  const body = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data);
  const disposition =
    file.kind === "pdf"
      ? `inline; filename="${encodeURIComponent(file.filename || "file.pdf")}"`
      : "inline";

  return new NextResponse(body, {
    headers: {
      "Content-Type": file.contentType || "application/octet-stream",
      "Content-Disposition": disposition,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
