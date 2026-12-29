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

  const text = `Hey ${firstName},

You're one of us now. Welcome to UKE!

Thank you for joining. You've just found your people: women in Kisumu who say yes to picnics, book circles, creative afternoons and long, lovely conversations.

No dress code for your personality. No need to have it all together. Just come as you are.

A LITTLE GIFT FROM US
${percent}% off your ticket to our very first UKE gathering.

Your code: ${code}

It's yours alone and works once, so keep it somewhere safe.

WHAT HAPPENS NEXT
1. Keep this email close. Your code lives here.
2. Watch your inbox. You'll be among the first to know when tickets go live.
3. Bring your bestie. She can join at ${siteUrl}/#join and get a code of her own.

We can't wait to meet you.

With love,
The UKE Team

${social.map(([name, url]) => `${name}: ${url}`).join("\n")}
Website: ${siteUrl}

You're getting this because you joined UKE at ${website}.
Unsubscribe: ${unsubscribe}`;

  // Email apps ignore style sheets, so every style sits on its own element. Newsreader and DM Sans
  // show where web fonts are allowed (Apple Mail); elsewhere it's Georgia and Helvetica.
  const serif = "font-family:Newsreader,Georgia,'Times New Roman',serif";
  const sans = "font-family:'DM Sans',Helvetica,Arial,sans-serif";
  const [aubergine, blush, cream, butter] = ["#391525", "#f8dcd8", "#fffaf5", "#f7df8b"];
  const p = `margin:0 0 18px;${sans};font-size:16px;line-height:1.65;color:${aubergine}`;
  const h2 = `margin:0;${serif};font-weight:400;font-size:30px;line-height:1.15;color:${aubergine}`;
  const steps = [
    ["Keep this email close.", "Your code lives here."],
    ["Watch your inbox.", "You'll be among the first to know when tickets go live."],
    ["Bring your bestie.", `She can <a href="${siteUrl}/#join" style="color:${aubergine}">join too</a> and get a code of her own.`],
  ];
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>You're officially part of UKE</title>
<style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&family=Newsreader:ital,wght@0,400;1,400&display=swap');
@media (max-width:480px){.pad{padding-left:26px!important;padding-right:26px!important}.big{font-size:42px!important}.off{font-size:58px!important}.code{font-size:21px!important;letter-spacing:1px!important}}</style></head>
<body style="margin:0;padding:0;background:#f5f0e6">
<div style="display:none;max-height:0;overflow:hidden">Thank you for joining us. There's a little gift inside: ${percent}% off our very first gathering.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f0e6" style="background:#f5f0e6"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td class="pad" align="center" bgcolor="${blush}" style="background:${blush};padding:36px 40px 26px">
<a href="${siteUrl}" style="text-decoration:none"><img src="${images}/logo-aubergine.png" width="118" alt="uke" style="display:inline-block;border:0;width:118px;height:auto;${serif};font-style:italic;font-size:44px;line-height:1.2;color:${aubergine}"></a>
<p style="margin:30px 0 10px;${sans};font-size:16px;line-height:1.5;color:${aubergine}">Hey ${escapeHtml(firstName)},</p>
<h1 class="big" style="margin:0;${serif};font-weight:400;font-size:54px;line-height:1;letter-spacing:-1px;color:${aubergine}">you're one<br><em>of us now.</em></h1>
</td></tr>
<tr><td bgcolor="${blush}" style="background:${blush};font-size:0;line-height:0"><img src="${images}/laughing-arch.jpg" width="560" alt="Two friends lean in close and laugh together in a pink boat on the lake" style="display:block;border:0;width:100%;height:auto"></td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:42px 56px 36px">
<p style="margin:0 0 18px;${serif};font-size:26px;line-height:1.3;color:${aubergine}">Welcome to UKE, and <em>thank you for joining.</em></p>
<p style="${p}">You've just found your people: women in Kisumu who say yes to picnics, book circles, creative afternoons and long, lovely conversations.</p>
<p style="${p};margin-bottom:0">No dress code for your personality. No need to have it all together. Just come as you are.</p>
</td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:0 40px 44px">
<img src="${images}/bow.png" width="112" alt="" style="display:block;border:0;width:112px;height:auto;margin:0 auto -14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${butter}" style="background:${butter};border-radius:28px;padding:38px 20px 32px">
<p style="margin:0 0 4px;${serif};font-style:italic;font-size:22px;line-height:1.3;color:${aubergine}">A little gift from us</p>
<p class="off" style="margin:0 0 6px;${serif};font-size:76px;line-height:1;letter-spacing:-2px;color:${aubergine}">${percent}% <em>off</em></p>
<p style="margin:0 auto 24px;max-width:300px;${sans};font-size:16px;line-height:1.5;color:${aubergine}">your ticket to our very first UKE gathering</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${cream}" style="background:${cream};border:2px dashed ${aubergine};border-radius:16px;padding:14px 22px">
<p class="code" style="margin:0;font-family:'Courier New',Courier,monospace;font-size:26px;line-height:1.3;font-weight:bold;letter-spacing:2px;white-space:nowrap;color:${aubergine}">${escapeHtml(code)}</p>
</td></tr></table>
<p style="margin:16px 0 0;${sans};font-size:14px;line-height:1.5;color:${aubergine}">Yours alone, and it works once.</p>
</td></tr></table>
</td></tr>
<tr><td class="pad" bgcolor="${cream}" style="background:${cream};padding:0 56px 40px">
<h2 style="${h2};text-align:center;padding-bottom:22px">What <em>happens next</em></h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps
    .map(
      ([title, line], i) => `
<tr><td width="52" valign="top" style="padding:0 0 18px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" valign="middle" width="38" height="38" bgcolor="${blush}" style="background:${blush};border-radius:19px;${serif};font-style:italic;font-size:20px;line-height:38px;color:${aubergine}">${i + 1}</td></tr></table></td>
<td valign="top" style="padding:5px 0 18px;${sans};font-size:16px;line-height:1.55;color:${aubergine}"><strong style="font-weight:600">${title}</strong> ${line}</td></tr>`,
    )
    .join("")}</table>
</td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:0 40px 40px">
<p style="margin:0 0 6px;${serif};font-size:26px;line-height:1.3;color:${aubergine}">We can't wait to meet you.</p>
<p style="margin:0;${serif};font-size:20px;line-height:1.45;color:${aubergine}"><em>With love,</em><br>The UKE Team</p>
</td></tr>
<tr><td bgcolor="${aubergine}" style="background:${aubergine};font-size:0;line-height:0"><img src="${images}/scallop-cream.png" width="560" alt="" style="display:block;border:0;width:100%;height:auto"></td></tr>
<tr><td class="pad" align="center" bgcolor="${aubergine}" style="background:${aubergine};padding:26px 40px 34px;${sans};font-size:14px;line-height:2;color:#f5f0e6">
<p style="margin:0 0 6px;${serif};font-style:italic;font-size:22px;line-height:1.3;color:${blush}">Come and say hi</p>
${social.map(([name, url]) => `<a href="${url}" style="color:${butter};text-decoration:underline">${name}</a>`).join(" &nbsp;&nbsp; ")}
<br><a href="${siteUrl}" style="color:#f5f0e6;text-decoration:none">${website}</a>
<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#d9cdc9">You're getting this because you joined UKE on our website.<br><a href="${escapeHtml(unsubscribe)}" style="color:#d9cdc9;text-decoration:underline">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject: "You're officially part of UKE 💌", text, html };
}
