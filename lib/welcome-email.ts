import { links, siteUrl } from "./site";

/** Where the email's pictures load from. */
const images = `${siteUrl}/email`;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Props = { firstName: string; code: string; percent: number; unsubscribe: string };

/** The welcome email. The words appear twice: in `text` (for apps that show plain emails) and in
 *  `html` (the designed one), so change both. */
export function welcomeEmail({ firstName, code, percent, unsubscribe }: Props) {
  const social = (
    [
      ["Instagram", links.instagram],
      ["TikTok", links.tiktok],
      ["X", links.x],
      ["Facebook", links.facebook],
    ] as const
  ).filter(([, url]) => url);
  const website = siteUrl.replace(/^https?:\/\//, "");

  const text = `Yay, ${firstName}, you're in!

Thank you for joining UKE. You're officially one of the girls, and we got you a present.

${percent}% OFF your ticket to our very first UKE gathering

Your code: ${code}

Just for you. Works once.

THINK...
- Picnics that turn into sunset plans
- Book circles with very good gossip
- Painting, pottery and getting a little messy
- New friends who feel like old ones

YOUR CUTE LITTLE TO-DO LIST
- Screenshot your code. Future you says thank you.
- Follow us on Instagram for the first peeks: ${links.instagram}
- Tell your bestie. She can join at ${siteUrl}/#join and get ${percent}% off too.

You'll be among the first to know when tickets go live, so start planning the outfit.

Big hugs,
The UKE Team

P.S. Your code is for our very first gathering only. Don't let it get lonely in here.

${social.map(([name, url]) => `${name}: ${url}`).join("\n")}
Website: ${siteUrl}

You're getting this because you joined UKE at ${website}.
Unsubscribe: ${unsubscribe}`;

  // Email apps ignore style sheets, so every style sits on its own element. Newsreader and DM Sans
  // show where web fonts are allowed (Apple Mail); elsewhere it's Georgia and Helvetica.
  const serif = "font-family:Newsreader,Georgia,'Times New Roman',serif";
  const sans = "font-family:'DM Sans',Helvetica,Arial,sans-serif";
  const [aubergine, blush, cream, butter, rose] = ["#391525", "#f8dcd8", "#fffaf5", "#f7df8b", "#d9536f"];
  const p = `margin:0 0 16px;${sans};font-size:17px;line-height:1.6;color:${aubergine}`;
  const h2 = `margin:0;${serif};font-weight:400;font-size:34px;line-height:1.1;letter-spacing:-.5px;color:${aubergine}`;
  const edge = (file: string, back: string) =>
    `<tr><td bgcolor="${back}" style="background:${back};font-size:0;line-height:0"><img src="${images}/${file}" width="560" alt="" style="display:block;border:0;width:100%;height:auto"></td></tr>`;
  const button = (href: string, label: string) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td align="center" bgcolor="${aubergine}" style="background:${aubergine};border-radius:99px"><a href="${href}" style="display:inline-block;padding:16px 30px;${sans};font-size:16px;line-height:1.2;font-weight:600;color:${butter};text-decoration:none">${label}</a></td></tr></table>`;
  const list = (rows: string[][]) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows
      .map(
        ([icon, line]) =>
          `<tr><td width="46" valign="top" style="padding:0 0 14px;font-size:26px;line-height:1.1">${icon}</td><td valign="top" style="padding:2px 0 14px;${sans};font-size:17px;line-height:1.5;color:${aubergine}">${line}</td></tr>`,
      )
      .join("")}</table>`;
  const bold = (s: string) => `<strong style="font-weight:600">${s}</strong>`;
  const link = (href: string, s: string) => `<a href="${href}" style="color:${aubergine};font-weight:600">${s}</a>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>Yay, you're in!</title>
<style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&family=Newsreader:ital,wght@0,400;1,400&display=swap');
@media (max-width:480px){.pad{padding-left:24px!important;padding-right:24px!important}.big{font-size:54px!important}.off{font-size:86px!important}.code{font-size:22px!important;letter-spacing:1px!important}}</style></head>
<body style="margin:0;padding:0;background:${blush}">
<div style="display:none;max-height:0;overflow:hidden">We got you a present: ${percent}% off our very first gathering. Come and open it!</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${blush}" background="${images}/gingham.png" style="background:${blush} url('${images}/gingham.png');background-size:24px 24px"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" bgcolor="${butter}" style="background:${butter};padding:12px 16px;${sans};font-size:15px;line-height:1.4;font-weight:600;color:${aubergine}">Psst... there's a present in here for you 🎀</td></tr>
<tr><td class="pad" align="center" bgcolor="${blush}" style="background:${blush};padding:32px 40px 18px">
<a href="${siteUrl}" style="text-decoration:none"><img src="${images}/logo-aubergine.png" width="104" alt="uke" style="display:inline-block;border:0;width:104px;height:auto;${serif};font-style:italic;font-size:40px;line-height:1.2;color:${aubergine}"></a>
<h1 class="big" style="margin:22px 0 14px;${serif};font-weight:400;font-size:78px;line-height:.95;letter-spacing:-2px;color:${aubergine}">Yay, <em>you're in!</em></h1>
<p style="${p};margin-bottom:0">${escapeHtml(firstName)}, thank you for joining UKE. You're officially one of the girls, and we got you a present.</p>
</td></tr>
<tr><td bgcolor="${blush}" style="background:${blush};font-size:0;line-height:0"><img src="${images}/polaroids.jpg" width="560" alt="Polaroids of UKE girls laughing together" style="display:block;border:0;width:100%;height:auto;${sans};font-size:14px;line-height:1.5;color:${aubergine}"></td></tr>
${edge("scallop-blush-on-rose.png", rose)}
<tr><td class="pad" align="center" bgcolor="${rose}" style="background:${rose};padding:20px 40px 26px">
<p style="margin:0;${serif};font-style:italic;font-size:28px;line-height:1.2;color:#ffffff">A little treat, on us</p>
<p class="off" style="margin:4px 0 6px;${serif};font-size:118px;line-height:.95;letter-spacing:-4px;color:${butter}">${percent}% <em>off</em></p>
<p style="margin:0 auto 22px;max-width:340px;${serif};font-size:23px;line-height:1.3;color:#ffffff">your ticket to our very first UKE gathering</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${cream}" style="background:${cream};border:3px dashed ${aubergine};border-radius:18px;padding:14px 22px 16px">
<p style="margin:0 0 2px;${sans};font-size:14px;line-height:1.4;color:${aubergine}">Your secret code</p>
<p class="code" style="margin:0;font-family:'Courier New',Courier,monospace;font-size:28px;line-height:1.3;font-weight:bold;letter-spacing:2px;white-space:nowrap;color:${aubergine}">${escapeHtml(code)}</p>
</td></tr></table>
<p style="margin:14px 0 0;${sans};font-size:16px;line-height:1.5;font-weight:600;color:#ffffff">Just for you. Works once. 💛</p>
</td></tr>
${edge("scallop-cream-on-rose.png", rose)}
<tr><td class="pad" bgcolor="${cream}" style="background:${cream};padding:30px 56px 26px">
<h2 style="${h2};text-align:center;padding-bottom:24px">Oh, the <em>plans we have</em></h2>
${list([
    ["🧺", "Picnics that turn into sunset plans"],
    ["📚", "Book circles with very good gossip"],
    ["🎨", "Painting, pottery and getting a little messy"],
    ["💕", "New friends who feel like old ones"],
  ])}
<div style="padding:14px 0 8px">${button(`${siteUrl}/#experiences`, "See what we're all about")}</div>
</td></tr>
<tr><td class="pad" bgcolor="${cream}" style="background:${cream};padding:14px 32px 34px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="${butter}" style="background:${butter};border-radius:26px;padding:28px 24px 16px">
<h2 style="${h2};font-size:29px;text-align:center;padding-bottom:20px">Your cute little <em style="white-space:nowrap">to-do list</em></h2>
${list([
    ["📸", `${bold("Screenshot your code.")} Future you says thank you.`],
    ["👀", `${bold("Follow us")} on ${link(links.instagram, "Instagram")} for the first peeks.`],
    ["👯‍♀️", `${bold("Tell your bestie.")} She can ${link(`${siteUrl}/#join`, "join here")} and get ${percent}% off too.`],
  ])}
</td></tr></table>
</td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:0 48px 40px">
<p style="${p}">You'll be among the first to know when tickets go live, so start planning the outfit.&nbsp;💃</p>
<p style="margin:0 0 22px;${serif};font-size:25px;line-height:1.35;color:${aubergine}"><em>Big hugs,</em><br>The UKE Team</p>
<p style="margin:0;${sans};font-size:15px;line-height:1.6;color:${aubergine}">${bold("P.S.")} Your code is for our very first gathering only. Don't let it get lonely in here.</p>
</td></tr>
${edge("scallop-cream.png", aubergine)}
<tr><td class="pad" align="center" bgcolor="${aubergine}" style="background:${aubergine};padding:26px 40px 34px;${sans};font-size:15px;line-height:2;color:#f5f0e6">
<p style="margin:0 0 6px;${serif};font-style:italic;font-size:24px;line-height:1.3;color:${blush}">Come hang out with us</p>
${social.map(([name, url]) => `<a href="${url}" style="color:${butter};text-decoration:underline">${name}</a>`).join(" &nbsp;&nbsp; ")}
<br><a href="${siteUrl}" style="color:#f5f0e6;text-decoration:none">${website}</a>
<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#d9cdc9">You're getting this because you joined UKE on our website.<br><a href="${escapeHtml(unsubscribe)}" style="color:#d9cdc9;text-decoration:underline">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject: `Yay, you're in! 🎀 Your ${percent}% off is inside`, text, html };
}
