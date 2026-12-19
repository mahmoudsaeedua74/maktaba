import { Schema, models, model } from "mongoose";

export type StoredFileDocument = {
  filename: string;
  contentType: string;
  kind: "image" | "pdf";
  data: Buffer;
  createdAt: Date;
  updatedAt: Date;
};

const StoredFileSchema = new Schema<StoredFileDocument>(
  {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    kind: { type: String, enum: ["image", "pdf"], required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export const StoredFile =
  models.StoredFile || model<StoredFileDocument>("StoredFile", StoredFileSchema);
