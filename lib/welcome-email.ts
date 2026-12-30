import { eventDay, links, siteUrl, upcoming } from "./site";

/** Where the email's pictures load from. */
const images = `${siteUrl}/email`;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Props = { firstName: string; unsubscribe: string };

/** The welcome email. The words appear twice: in `text` (for apps that show plain emails) and in
 *  `html` (the designed one), so change both. The next event comes from `events` in lib/site.ts, and
 *  that part disappears when there isn't one. */
export function welcomeEmail({ firstName, unsubscribe }: Props) {
  const social = (
    [
      ["Instagram", links.instagram],
      ["TikTok", links.tiktok],
      ["X", links.x],
      ["Facebook", links.facebook],
    ] as const
  ).filter(([, url]) => url);
  const website = siteUrl.replace(/^https?:\/\//, "");

  const [event] = upcoming();
  const when = event && [eventDay(event.date), event.time].filter(Boolean).join(", ");
  const tickets = event?.ticketUrl || `${siteUrl}/#events`;

  const text = `You belong here, ${firstName}.

We're so happy you found us. Thank you for joining UKE.

Can we tell you a secret?
Making friends as a grown woman is hard. Everyone is busy, everyone is tired, and nobody wants to be the first to say "I'd love more girlfriends."

So we said it first.

UKE is for the woman in Kisumu who wants more laughing, more trying new things and more people who just get it. You don't need a plus one, a perfect outfit or a life that's all figured out. Just you is plenty.
${
  event
    ? `
YOUR FIRST DATE WITH US: ${event.title}
When: ${when}
Where: ${event.where}${event.price ? `\nTickets: ${event.price}` : ""}

${(event.expect ?? []).map((x) => `- ${[x.title, x.text].filter(Boolean).join(" ")}`).join("\n")}

Save your seat: ${tickets}

Coming alone? Perfect. That's exactly who we made this for.
`
    : ""
}
WANT TO BRING YOUR PERSON?
Send her this so she can join too: ${siteUrl}/#join

One day you'll look back and say, "That's when it all started." We can't wait to be there for it.

With so much love,
The UKE Team

P.S. Hit reply and tell us one thing you're dreaming of for the new year. We'd love to know.

Found this in Junk? Tap "Not junk" and add ${links.email} to your contacts, so you never miss an invite.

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
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>You belong here</title>
<style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&family=Newsreader:ital,wght@0,400;1,400&display=swap');
@media (max-width:480px){.pad{padding-left:24px!important;padding-right:24px!important}.big{font-size:54px!important}.off{font-size:44px!important}}</style></head>
<body style="margin:0;padding:0;background:${blush}">
<div style="display:none;max-height:0;overflow:hidden">We're so happy you found us. ${event ? "And we've already saved you a date." : "Come on in."}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${blush}" background="${images}/gingham.png" style="background:${blush} url('${images}/gingham.png');background-size:24px 24px"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" bgcolor="${butter}" style="background:${butter};padding:12px 16px;${sans};font-size:15px;line-height:1.4;font-weight:600;color:${aubergine}">A little love letter, just for you 💌</td></tr>
<tr><td class="pad" align="center" bgcolor="${blush}" style="background:${blush};padding:32px 40px 18px">
<a href="${siteUrl}" style="text-decoration:none"><img src="${images}/logo-aubergine.png" width="104" alt="uke" style="display:inline-block;border:0;width:104px;height:auto;${serif};font-style:italic;font-size:40px;line-height:1.2;color:${aubergine}"></a>
<h1 class="big" style="margin:22px 0 14px;${serif};font-weight:400;font-size:78px;line-height:.95;letter-spacing:-2px;color:${aubergine}">You <em>belong here.</em></h1>
<p style="${p};margin-bottom:0">${escapeHtml(firstName)}, we're so happy you found us. Thank you for joining UKE.</p>
</td></tr>
<tr><td bgcolor="${blush}" style="background:${blush};font-size:0;line-height:0"><img src="${images}/polaroids.jpg" width="560" alt="Polaroids of UKE girls laughing together" style="display:block;border:0;width:100%;height:auto;${sans};font-size:14px;line-height:1.5;color:${aubergine}"></td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:38px 56px 30px">
<h2 style="${h2};padding-bottom:18px">Can we tell you <em>a secret?</em></h2>
<p style="${p}">Making friends as a grown woman is hard. Everyone is busy, everyone is tired, and nobody wants to be the first to say <em>&ldquo;I'd love more girlfriends.&rdquo;</em></p>
<p style="margin:0 0 16px;${serif};font-size:27px;line-height:1.3;color:${rose}"><em>So we said it first.</em></p>
<p style="${p};margin-bottom:0">UKE is for the woman in Kisumu who wants more laughing, more trying new things and more people who just get it. You don't need a plus one, a perfect outfit or a life that's all figured out. ${bold("Just you is plenty.")}</p>
</td></tr>
${
  event
    ? `<tr><td bgcolor="${cream}" style="background:${cream};font-size:0;line-height:0"><img src="${images}/scallop-rose-on-cream.png" width="560" alt="" style="display:block;border:0;width:100%;height:auto"></td></tr>
<tr><td class="pad" align="center" bgcolor="${rose}" style="background:${rose};padding:20px 40px 26px">
<p style="margin:0 0 6px;${serif};font-style:italic;font-size:26px;line-height:1.2;color:#ffffff">Your first date with us</p>
<p class="off" style="margin:0 0 22px;${serif};font-size:54px;line-height:1;letter-spacing:-1.5px;color:${butter}">${escapeHtml(event.title)}</p>
${event.image ? `<a href="${tickets}"><img src="${siteUrl}${event.image}" width="440" alt="Poster for the ${escapeHtml(event.title)}" style="display:block;border:8px solid ${cream};width:100%;max-width:440px;height:auto;margin:0 auto 22px;box-sizing:border-box;${sans};font-size:14px;color:#ffffff"></a>` : ""}
<p style="margin:0 0 4px;${sans};font-size:18px;line-height:1.5;font-weight:600;color:#ffffff">${when}</p>
<p style="margin:0 0 22px;${sans};font-size:18px;line-height:1.5;font-weight:600;color:#ffffff">${escapeHtml(event.where)}${event.price ? `<br>${escapeHtml(event.price)}` : ""}</p>
${button(tickets, "Save my seat")}
<p style="margin:20px auto 0;max-width:340px;${serif};font-size:22px;line-height:1.35;color:#ffffff">Coming alone? <em>Perfect.</em> That's exactly who we made this for.</p>
</td></tr>
${edge("scallop-cream-on-rose.png", rose)}
${
  event.expect
    ? `<tr><td class="pad" bgcolor="${cream}" style="background:${cream};padding:30px 56px 16px">
<h2 style="${h2};text-align:center;padding-bottom:22px">Now <em>picture it</em></h2>
${list(event.expect.map((x, i) => [["💖", "🎀", "💌", "📸", "🥂"][i % 5], `${bold(escapeHtml(x.title))}${x.text ? ` ${escapeHtml(x.text)}` : ""}`]))}
</td></tr>`
    : ""
}`
    : ""
}
<tr><td class="pad" bgcolor="${cream}" style="background:${cream};padding:14px 32px 34px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${butter}" style="background:${butter};border-radius:26px;padding:28px 26px 28px">
<h2 style="${h2};font-size:29px;padding-bottom:10px">Everything's better <em>with your person</em></h2>
<p style="${p}">You just thought of someone, didn't you? Forward her this, or send her our way.</p>
<p style="margin:0;${sans};font-size:17px;line-height:1.5">${link(`${siteUrl}/#join`, "Invite my bestie")} 👯‍♀️</p>
</td></tr></table>
</td></tr>
<tr><td class="pad" align="center" bgcolor="${cream}" style="background:${cream};padding:0 48px 40px">
<p style="${p}">One day you'll look back and say, <em>&ldquo;That's when it all started.&rdquo;</em> We can't wait to be there for it.</p>
<p style="margin:0 0 22px;${serif};font-size:25px;line-height:1.35;color:${aubergine}"><em>With so much love,</em><br>The UKE Team</p>
<p style="margin:0;${sans};font-size:15px;line-height:1.6;color:${aubergine}">${bold("P.S.")} Hit reply and tell us one thing you're dreaming of for the new year. We'd love to know.</p>
<p style="margin:14px 0 0;${sans};font-size:15px;line-height:1.6;color:${aubergine}">Found this in Junk? Tap ${bold("Not junk")} and add ${links.email} to your contacts, so you never miss an invite.</p>
</td></tr>
${edge("scallop-cream.png", aubergine)}
<tr><td class="pad" align="center" bgcolor="${aubergine}" style="background:${aubergine};padding:26px 40px 34px;${sans};font-size:15px;line-height:2;color:#f5f0e6">
<p style="margin:0 0 6px;${serif};font-style:italic;font-size:24px;line-height:1.3;color:${blush}">Come hang out with us</p>
${social.map(([name, url]) => `<a href="${url}" style="color:${butter};text-decoration:underline">${name}</a>`).join(" &nbsp;&nbsp; ")}
<br><a href="${siteUrl}" style="color:#f5f0e6;text-decoration:none">${website}</a>
<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#d9cdc9">You're getting this because you joined UKE on our website.<br><a href="${escapeHtml(unsubscribe)}" style="color:#d9cdc9;text-decoration:underline">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject: `You belong here, ${firstName} 💌`, text, html };
}
