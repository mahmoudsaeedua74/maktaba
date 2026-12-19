import mongoose, { Schema, models, model } from "mongoose";

export type LibraryItemDocument = {
  title: string;
  description: string;
  imageUrl: string;
  pdfUrl: string;
  videoUrl: string;
  createdAt: Date;
  updatedAt: Date;
};

const LibraryItemSchema = new Schema<LibraryItemDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    pdfUrl: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export const LibraryItem =
  models.LibraryItem || model<LibraryItemDocument>("LibraryItem", LibraryItemSchema);

export function serializeItem(doc: mongoose.Document & LibraryItemDocument) {
  return {
    _id: String(doc._id),
    title: doc.title,
    description: doc.description || "",
    imageUrl: doc.imageUrl || "",
    pdfUrl: doc.pdfUrl || "",
    videoUrl: doc.videoUrl || "",
    createdAt: doc.createdAt?.toISOString?.() || "",
    updatedAt: doc.updatedAt?.toISOString?.() || "",
  };
}
