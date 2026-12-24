// Turns every image in artwork-source/ into the optimised WebP sizes the site uses.
// Usage: drop my-album.jpg into artwork-source/, then run `npm run artwork`.
import { mkdir, readdir } from 'node:fs/promises';
import { parse } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'artwork-source';
const OUTPUT = 'src/assets/albums';
const SIZES = [320, 640, 1200];

await mkdir(OUTPUT, { recursive: true });
const files = (await readdir(SOURCE)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));

await Promise.all(
  files.flatMap((file) =>
    SIZES.map((size) =>
      sharp(`${SOURCE}/${file}`)
        .resize(size, size, { fit: 'cover', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(`${OUTPUT}/${parse(file).name}-${size}.webp`),
    ),
  ),
);
console.log(`Optimised ${files.length} covers.`);
