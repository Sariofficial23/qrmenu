// Prepares the source photos for the site. Run: npm run images
// Inputs (not committed): scripts/src-portrait.png, scripts/src-about.png, scripts/src-delivery.jpg
// Outputs: public/images/*.jpg (high-quality masters; next/image serves AVIF/WebP from them) and public/og.jpg.
// Faces are never retouched: only resize/crop and recompression.
import sharp from "sharp";
import { existsSync } from "node:fs";

const out = "public/images";
const jobs = [
  ["scripts/src-portrait.png", `${out}/sardor-portrait.jpg`, 1254],
  ["scripts/src-about.png", `${out}/sardor-about.jpg`, 1254],
  ["scripts/src-delivery.jpg", `${out}/delivery-bot.jpg`, 1671],
];
for (const [src, dst, w] of jobs) {
  if (!existsSync(src)) { console.warn("skip", src); continue; }
  await sharp(src).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toFile(dst);
  console.log("wrote", dst);
}

// Open Graph image 1200x630: dark panel with brand text, portrait on the right.
if (existsSync("scripts/src-portrait.png")) {
  const portrait = await sharp("scripts/src-portrait.png").resize(560, 630, { fit: "cover", position: "top" }).toBuffer();
  const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="g" cx="0.75" cy="0.5" r="0.6"><stop offset="0" stop-color="#FF7900" stop-opacity=".35"/><stop offset="1" stop-color="#0B0B0D" stop-opacity="0"/></radialGradient></defs>
    <rect width="1200" height="630" fill="#0B0B0D"/><rect width="1200" height="630" fill="url(#g)"/>
    <text x="64" y="110" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF" letter-spacing="2">SARDOR<tspan fill="#FF7900">.AI</tspan></text>
    <text font-family="DejaVu Sans, Arial, sans-serif" font-size="44" font-weight="700" fill="#FFFFFF">
      <tspan x="64" y="250">Biznesingizni kelajak</tspan><tspan x="64" y="306">texnologiyalari bilan</tspan><tspan x="64" y="362" fill="#FFB347">rivojlantiring.</tspan></text>
    <text x="64" y="470" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" fill="#A1A1AA">AI · Web · Mobil ilovalar · Telegram botlar</text>
    <rect x="64" y="520" width="120" height="4" rx="2" fill="#FF7900"/></svg>`;
  await sharp(Buffer.from(svg)).composite([{ input: portrait, left: 640, top: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile("public/og.jpg");
  console.log("wrote public/og.jpg");
}
