// Makes the pictures in the welcome email. Run it by hand after changing the photo, logo or colours:
//   node scripts/email-images.mjs
// Emails already sent load these from the website, so give a changed picture a new file name.
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const [aubergine, blush, blushDeep, cream] = ["#391525", "#f8dcd8", "#eeb9b6", "#fffaf5"];
const W = 1120; // twice the email's width, so it's sharp on phones
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const save = (input, file) => sharp(input).png({ palette: true, quality: 90 }).toFile(`public/email/${file}`);

const logo = (await readFile("public/uke-logo.svg", "utf8")).replaceAll("currentColor", aubergine);
await sharp(Buffer.from(logo), { density: 150 }).resize({ width: 300 }).png({ palette: true }).toFile("public/email/logo-aubergine.png");

// A satin bow with long tails.
const bow = `<g stroke="${aubergine}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path fill="${blushDeep}" d="M146 96C128 140 96 176 62 208L92 206 104 234C136 196 156 150 160 104Z"/>
<path fill="${blushDeep}" d="M174 96C192 140 224 176 258 208L228 206 216 234C184 196 164 150 160 104Z"/>
<path fill="${blush}" d="M146 78C110 30 50 8 26 28C6 46 10 112 30 128C54 146 112 124 146 96Z"/>
<path fill="${blush}" d="M174 78C210 30 270 8 294 28C314 46 310 112 290 128C266 146 208 124 174 96Z"/>
<path fill="none" d="M142 84C112 72 82 66 58 72M142 92C116 94 88 100 68 110M178 84C208 72 238 66 262 72M178 92C204 94 232 100 252 110"/>
<rect fill="${blushDeep}" x="140" y="66" width="40" height="42" rx="13"/></g>`;
await save(svg(320, 250, `<g transform="translate(0 4)">${bow}</g>`), "bow.png");

// The photo in an arch with a scalloped frame, like a keepsake card.
const [pw, ph] = [760, 900];
const [x, y] = [(W - pw) / 2, 50];
const arch = (o) => `M${x - o} ${y + ph}V${y + pw / 2}A${pw / 2 + o} ${pw / 2 + o} 0 0 1 ${x + pw + o} ${y + pw / 2}V${y + ph}Z`;
const beads = [];
const [r, gap] = [pw / 2 + 24, 43];
const turns = Math.round((Math.PI * r) / gap);
for (let i = 0; i <= turns; i++) {
  const a = Math.PI + (Math.PI * i) / turns;
  beads.push([W / 2 + r * Math.cos(a), y + pw / 2 + r * Math.sin(a)]);
}
for (let v = y + pw / 2 + gap; v < y + ph + gap; v += gap) beads.push([x - 24, v], [x + pw + 24, v]);
const photo = await sharp("public/images/uke/laughing-together.jpg").resize(pw, ph, { fit: "cover", position: "top" }).toBuffer();
const mask = svg(pw, ph, `<path d="M0 ${ph}V${pw / 2}A${pw / 2} ${pw / 2} 0 0 1 ${pw} ${pw / 2}V${ph}Z"/>`);
await sharp(svg(W, y + ph, `<rect width="100%" height="100%" fill="${blush}"/><g fill="${cream}">${beads.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="25"/>`).join("")}<path d="${arch(24)}"/></g><g fill="${blush}">${beads.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6"/>`).join("")}</g>`))
  .composite([{ input: await sharp(photo).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer(), left: x, top: y }])
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile("public/email/laughing-arch.jpg");

// Scalloped edges between the coloured blocks.
const scallops = (colour, back) => {
  const n = 20;
  const d = W / n;
  return svg(W, 44, `<rect width="100%" height="100%" fill="${back}"/><g fill="${colour}"><rect width="100%" height="14"/>${Array.from({ length: n }, (_, i) => `<circle cx="${d * (i + 0.5)}" cy="14" r="${d / 2}"/>`).join("")}</g>`);
};
await save(scallops(cream, aubergine), "scallop-cream.png");
