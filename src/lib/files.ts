import { connectDB } from "@/lib/mongodb";
import { StoredFile } from "@/models/StoredFile";

export function getStoredFileId(fileUrl: string) {
  const match = fileUrl.match(/^\/api\/files\/([a-fA-F0-9]{24})$/);
  return match?.[1] || "";
}

export async function removeStoredFile(fileUrl: string) {
  const id = getStoredFileId(fileUrl);
  if (!id) return;

  await connectDB();
  await StoredFile.findByIdAndDelete(id);
}
