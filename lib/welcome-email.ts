import { joinDiscount, links, siteUrl } from "./site";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The welcome email. The sheet script swaps {{CODE}} for the member's own code when it sends. */
export function welcomeEmail(firstName: string) {
  const discount = joinDiscount || "a discount";
  const live = !siteUrl.includes("localhost");
  const social = (
    [
      ["Instagram", links.instagram],
      ["TikTok", links.tiktok],
      ["X", links.x],
      ["Facebook", links.facebook],
    ] as const
  ).filter(([, url]) => url);

  const text = `Hi ${firstName},

Thank you for joining the Uke community. We're so glad you're here.

Here is your code for ${discount} on our next event:

{{CODE}}

Keep this email and use the code when tickets open. We'll write to you as soon as there's a date.

Uke
A space for women to connect, explore and simply be.

${social.map(([name, url]) => `${name}: ${url}`).join("\n")}${live ? `\nWebsite: ${siteUrl}` : ""}

You're getting this because you joined Uke on our website. To unsubscribe, reply with "unsubscribe".`;

  const serif = "font-family:Georgia,'Times New Roman',serif";
  const sans = "font-family:Helvetica,Arial,sans-serif";
  const html = `<!doctype html>
<html lang="en"><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:#f5f0e6">
<div style="display:none;max-height:0;overflow:hidden">Your discount code for our next event is inside.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td align="center" style="background:#391525;padding:40px 28px 36px">
<p style="margin:0 0 20px;${serif};font-style:italic;font-size:44px;line-height:1;color:#f7df8b">uke</p>
<h1 style="margin:0;${serif};font-weight:normal;font-size:30px;line-height:1.2;color:#f5f0e6">Thank you for joining, ${escapeHtml(firstName)}.</h1>
</td></tr>
<tr><td style="background:#ffffff;padding:32px 28px;${sans};font-size:16px;line-height:1.6;color:#391525">
<p style="margin:0 0 16px">Welcome to the Uke community. We're so glad you're here.</p>
<p style="margin:0 0 16px">Here is your code for ${escapeHtml(discount)} on our next event:</p>
<p style="margin:0 0 20px;padding:18px 12px;background:#f7df8b;text-align:center;font-family:'Courier New',monospace;font-size:24px;font-weight:bold;letter-spacing:2px;color:#391525">{{CODE}}</p>
<p style="margin:0">Keep this email and use the code when tickets open. We'll write to you as soon as there's a date.</p>
</td></tr>
<tr><td align="center" style="padding:24px 28px;${sans};font-size:14px;line-height:1.8;color:#391525">
${social.map(([name, url]) => `<a href="${url}" style="color:#391525">${name}</a>`).join(" &nbsp; ")}${live ? `<br><a href="${siteUrl}" style="color:#391525">${siteUrl.replace(/^https?:\/\//, "")}</a>` : ""}
<p style="margin:16px 0 0;font-size:12px;line-height:1.5">You're getting this because you joined Uke on our website. To unsubscribe, reply with "unsubscribe".</p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject: "Thank you for joining the Uke community", text, html };
}
