import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs/promises';

const SRC_DIR = 'C:\\Users\\hp\\.gemini\\antigravity\\brain\\e9ba7ac3-7505-4672-a60e-e3cee0a188d2\\scratch\\assets_check';
const OUT_DIR = path.resolve('public/images/projects');

await fs.mkdir(OUT_DIR, { recursive: true });

const jobs = [
  { in: 'tradeguard_01.jpg', outBase: 'tradeguard-overview', width: 1280 },
  { in: 'tradeguard_05.jpg', outBase: 'tradeguard-evidence', width: 1280 },
  { in: 'tradeguard_04.jpg', outBase: 'tradeguard-settlement', width: 1280 },
  { in: 'tutoring_arch.png', outBase: 'tutoring-rag-architecture', width: 1200 },
];

for (const job of jobs) {
  const inputPath = path.join(SRC_DIR, job.in);
  const webpPath = path.join(OUT_DIR, `${job.outBase}.webp`);
  const avifPath = path.join(OUT_DIR, `${job.outBase}.avif`);
  await sharp(inputPath)
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(webpPath);
  await sharp(inputPath)
    .resize({ width: job.width, withoutEnlargement: true })
    .avif({ quality: 65 })
    .toFile(avifPath);
  const st = await fs.stat(webpPath);
  console.log(`Generated ${job.outBase}.webp (${st.size} B) & .avif`);
}
