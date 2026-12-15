import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

//! Upload the file to Vercel Blob and return its URL; this mock saves it in public/uploads, which only works locally
export async function uploadFile(file: File, folder: string) {
  const extension = file.type === "image/png" ? "png" : "jpg";
  const name = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${folder}/${name}`;
}
