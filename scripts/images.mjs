// Runs after every build: makes each photo in lib/image-widths.json's sizes, in /out/_img.
import { mkdir, readdir } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp";
import imageWidths from "../lib/image-widths.json" with { type: "json" };

const jobs = [];
for (const folder of ["images/uke", "events"]) {
  const files = await readdir(join("public", folder)).catch(() => []);
  const photos = files.filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));
  if (photos.length) await mkdir(join("out/_img", folder), { recursive: true });
  for (const file of photos)
    for (const width of imageWidths)
      jobs.push([join("public", folder, file), width, join("out/_img", folder, `${parse(file).name}-${width}.webp`)]);
}

const total = jobs.length;
async function work() {
  for (let job; (job = jobs.pop()); ) {
    const [from, width, to] = job;
    await sharp(from).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(to);
  }
}
await Promise.all([work(), work(), work(), work()]);
console.log(`Made ${total} photo sizes.`);
