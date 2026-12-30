// Makes the pictures in the welcome email. Run it by hand after changing the photo, logo or colours:
//   node scripts/email-images.mjs
// Emails already sent load these from the website, so give a changed picture a new file name.
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const [aubergine, blush, blushDeep, cream, rose, butter] = ["#391525", "#f8dcd8", "#eeb9b6", "#fffaf5", "#d9536f", "#f7df8b"];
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

// Pink gingham for behind the email. It repeats, so one small square is enough.
await save(svg(48, 48, `<rect width="48" height="48" fill="${cream}"/><g fill="#f0a9ae" fill-opacity=".5"><rect width="24" height="48"/><rect width="48" height="24"/></g>`), "gingham.png");

const heart = (x, y, size, fill, turn = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 100})" fill="${fill}" stroke="${aubergine}" stroke-width="${500 / size}" stroke-linejoin="round" d="M0 38C-58 0-48-42-22-42C-8-42 0-30 0-22C0-30 8-42 22-42C48-42 58 0 0 38Z"/>`;
const sparkle = (x, y, r, fill) => `<path transform="translate(${x} ${y}) scale(${r})" fill="${fill}" d="M0-1C.12-.25 .25-.12 1 0C.25 .12 .12 .25 0 1C-.12 .25-.25 .12-1 0C-.25-.12-.12-.25 0-1Z"/>`;

// Two polaroids, taped up with a bow and hearts.
const polaroid = async (file, turn, crop) => {
  const [w, h, edge, foot] = [438, 484, 26, 80];
  const photo = await sharp(`public/images/uke/${file}`).extract(crop).resize(w, h, { fit: "cover" }).toBuffer();
  const card = await sharp({ create: { width: w + edge * 2, height: h + edge + foot, channels: 4, background: cream } })
    .composite([{ input: photo, left: edge, top: edge }, { input: svg(w + edge * 2, h + edge + foot, `<rect x="2" y="2" width="${w + edge * 2 - 4}" height="${h + edge + foot - 4}" fill="none" stroke="${aubergine}" stroke-width="4"/>${heart(w / 2 + edge, h + edge + foot / 2 + 2, 44, rose)}`), left: 0, top: 0 }])
    .png()
    .toBuffer();
  return sharp(card).rotate(turn, { background: "#0000" }).png().toBuffer();
};
const H = 800;
await sharp({ create: { width: W, height: H, channels: 3, background: blush } })
  .composite([
    { input: await polaroid("big-smile.jpg", 6, { left: 0, top: 130, width: 842, height: 931 }), left: 545, top: 130 },
    { input: await polaroid("laughing-together.jpg", -6, { left: 0, top: 180, width: 948, height: 1048 }), left: 36, top: 84 },
    { input: svg(W, H, `<g transform="translate(428 14) scale(.85)">${bow}</g>${heart(70, 70, 74, rose, -16)}${heart(1050, 90, 58, butter, 14)}${heart(566, 742, 66, butter, -10)}${sparkle(985, 52, 34, cream)}${sparkle(150, 760, 28, cream)}${sparkle(1080, 720, 38, cream)}${sparkle(38, 420, 26, cream)}`), left: 0, top: 0 },
  ])
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile("public/email/polaroids.jpg");

// Scalloped edges, for the top and bottom of the coupon and above the footer.
const scallops = (colour, back, flip) => {
  const n = 20;
  const d = W / n;
  return svg(W, 44, `<rect width="100%" height="100%" fill="${back}"/><g fill="${colour}"${flip ? ` transform="translate(0 44) scale(1 -1)"` : ""}><rect width="100%" height="14"/>${Array.from({ length: n }, (_, i) => `<circle cx="${d * (i + 0.5)}" cy="14" r="${d / 2}"/>`).join("")}</g>`);
};
await save(scallops(rose, cream, true), "scallop-rose-on-cream.png");
await save(scallops(cream, rose, true), "scallop-cream-on-rose.png");
await save(scallops(cream, aubergine), "scallop-cream.png");
