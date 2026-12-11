import nodemailer from "nodemailer";

export interface QuoteEnquiry {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message: string;
  source: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

function sanitizeHeaderValue(value: string, stripQuotes = false): string {
  const cleaned = value.replace(/[\r\n]+/g, " ").trim();
  return stripQuotes ? cleaned.replace(/"/g, "") : cleaned;
}

async function sendViaHostingerApi(params: {
  mailboxId: string;
  token: string;
  to: string;
  displayName: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const res = await fetch(
    `https://api.mail.hostinger.com/api/v1/mailboxes/${encodeURIComponent(params.mailboxId)}/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: [params.to],
        displayName: params.displayName,
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
      signal: AbortSignal.timeout(12000),
    },
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Hostinger Mail API returned ${res.status}: ${body.slice(0, 200)}`);
  }
}

function createTransporter() {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  const user = process.env.SMTP_USER || "info@griharoopam.com";
  const pass = process.env.SMTP_PASS;

  if (!pass) {
    throw new Error("SMTP_PASS environment variable is not configured");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

function formatIstTimestamp(): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

function buildLeadHtml(enquiry: QuoteEnquiry, submittedAt: string): string {
  const name = escapeHtml(enquiry.name);
  const email = escapeHtml(enquiry.email);
  const phone = enquiry.phone ? escapeHtml(enquiry.phone) : "Not provided";
  const projectType = escapeHtml(enquiry.projectType || "Project Enquiry");
  const budget = escapeHtml(enquiry.budget || "To be discussed");
  const messageHtml = escapeHtml(enquiry.message).replace(/\r?\n/g, "<br />");
  const source = escapeHtml(enquiry.source || "website");
  const replyHref = `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(
    `Re: Your Griha Roopam Enquiry (${enquiry.projectType || "Project Enquiry"})`,
  )}`;

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background-color:#F5EFE6;color:#402220;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #D8C3A5;border-radius:4px;overflow:hidden;">
    <tr>
      <td style="background-color:#402220;padding:24px 28px;border-bottom:3px solid #CD924A;">
        <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#CD924A;">Griha Roopam · New Website Quote</p>
        <h1 style="margin:8px 0 0;font-size:22px;font-weight:400;color:#F5EFE6;">${projectType} — ${name}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;width:150px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Name</td>
            <td style="padding:8px 0;font-size:15px;color:#402220;font-weight:600;">${name}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Email</td>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:15px;color:#402220;"><a href="mailto:${email}" style="color:#402220;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Phone</td>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:15px;color:#402220;">${phone}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Project Type</td>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:15px;color:#402220;">${projectType}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Approx. Budget</td>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:15px;color:#402220;">${budget}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8B7765;vertical-align:top;">Submitted</td>
            <td style="padding:8px 0;border-top:1px solid #EDE4D6;font-size:14px;color:#8B7765;">${escapeHtml(submittedAt)} IST · ${source}</td>
          </tr>
        </table>
        <div style="margin-top:20px;padding:16px 18px;background-color:#F5EFE6;border-left:3px solid #CD924A;">
          <p style="margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#8B7765;">Project Brief</p>
          <p style="margin:0;font-size:15px;line-height:1.6;color:#402220;">${messageHtml}</p>
        </div>
        <div style="margin-top:22px;">
          <a href="${escapeHtml(replyHref)}" style="display:inline-block;padding:11px 20px;background-color:#402220;color:#F5EFE6;text-decoration:none;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">Reply to ${name}</a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAutoReplyHtml(enquiry: QuoteEnquiry): string {
  const name = escapeHtml(enquiry.name);
  const projectType = escapeHtml(enquiry.projectType || "Project Enquiry");
  const budget = escapeHtml(enquiry.budget || "To be discussed");
  const messageHtml = escapeHtml(enquiry.message).replace(/\r?\n/g, "<br />");

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background-color:#F5EFE6;color:#402220;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #D8C3A5;border-radius:4px;overflow:hidden;">
    <tr>
      <td style="background-color:#402220;padding:24px 28px;border-bottom:3px solid #CD924A;">
        <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#CD924A;">Griha Roopam</p>
        <h1 style="margin:8px 0 0;font-size:22px;font-weight:400;color:#F5EFE6;">Thank you for reaching out, ${name}.</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;font-size:15px;line-height:1.65;color:#402220;">
        <p style="margin:0 0 16px;">We have received your project enquiry and shared it with our studio team. One of our architects or project leads will review your brief and respond within one business day.</p>
        <div style="margin:20px 0;padding:16px 18px;background-color:#F5EFE6;border-left:3px solid #CD924A;">
          <p style="margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#8B7765;">Your Summary</p>
          <p style="margin:0 0 6px;"><strong>Project Type:</strong> ${projectType}</p>
          <p style="margin:0 0 10px;"><strong>Approximate Budget:</strong> ${budget}</p>
          <p style="margin:0;color:#402220;">${messageHtml}</p>
        </div>
        <p style="margin:18px 0 6px;font-size:13px;color:#8B7765;">
          <strong style="color:#402220;">Griha Roopam Studio</strong><br />
          8th Main, 13th A Cross, Judicial Layout, GKVK Post, Bengaluru - 560065<br />
          Phone: <a href="tel:+919110409979" style="color:#402220;">+91 9110409979</a> · Email: <a href="mailto:info@griharoopam.com" style="color:#402220;">info@griharoopam.com</a><br />
          Monday – Saturday, 9:30 – 18:30
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends a website quote notification to the studio inbox and a best-effort
 * thank-you confirmation email back to the customer via Hostinger Mail API
 * (preferred on Railway) or Hostinger SMTP fallback.
 */
export async function sendQuoteEmails(enquiry: QuoteEnquiry): Promise<{ autoReplySent: boolean }> {
  const user = process.env.SMTP_USER || "info@griharoopam.com";
  const from = process.env.QUOTE_FROM_EMAIL || `Griha Roopam <${user}>`;
  const to = process.env.QUOTE_TO_EMAIL || "info@griharoopam.com";
  const submittedAt = formatIstTimestamp();

  const safeName = sanitizeHeaderValue(enquiry.name, true);
  const safeEmail = sanitizeHeaderValue(enquiry.email);
  const safeProjectType = sanitizeHeaderValue(enquiry.projectType || "Project Enquiry");
  const phoneDisplay = enquiry.phone || "Not provided";
  const budgetDisplay = enquiry.budget || "To be discussed";

  const leadSubject = `New Quote Request — ${safeProjectType} (${safeName})`;
  const leadText = [
    "New Website Quote Request — Griha Roopam",
    "",
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Phone: ${phoneDisplay}`,
    `Project Type: ${enquiry.projectType || "Project Enquiry"}`,
    `Approximate Budget: ${budgetDisplay}`,
    `Submitted: ${submittedAt} IST`,
    `Source: ${enquiry.source || "website"}`,
    "",
    "Project Brief:",
    enquiry.message,
  ].join("\n");
  const leadHtml = buildLeadHtml(enquiry, submittedAt);

  const replySubject = "We have received your enquiry — Griha Roopam";
  const replyText = [
    `Dear ${enquiry.name},`,
    "",
    "Thank you for reaching out to Griha Roopam. We have received your project enquiry and our studio team will respond within one business day.",
    "",
    "Your Summary:",
    `Project Type: ${enquiry.projectType || "Project Enquiry"}`,
    `Approximate Budget: ${budgetDisplay}`,
    `Brief: ${enquiry.message}`,
    "",
    "Griha Roopam Studio",
    "8th Main, 13th A Cross, Judicial Layout, GKVK Post, Bengaluru - 560065",
    "Phone: +91 9110409979 | Email: info@griharoopam.com",
    "Monday – Saturday, 9:30 – 18:30",
  ].join("\n");
  const replyHtml = buildAutoReplyHtml(enquiry);

  const apiToken = process.env.HOSTINGER_MAIL_API_TOKEN?.trim();
  const mailboxId = process.env.HOSTINGER_MAILBOX_ID?.trim();

  if (apiToken && mailboxId) {
    await sendViaHostingerApi({
      mailboxId,
      token: apiToken,
      to,
      displayName: "Griha Roopam Website",
      subject: leadSubject,
      text: leadText,
      html: leadHtml,
    });

    try {
      await sendViaHostingerApi({
        mailboxId,
        token: apiToken,
        to: safeEmail,
        displayName: "Griha Roopam",
        subject: replySubject,
        text: replyText,
        html: replyHtml,
      });
      return { autoReplySent: true };
    } catch (err) {
      console.warn("[mailer] Customer auto-reply failed:", err);
      return { autoReplySent: false };
    }
  }

  const transporter = createTransporter();

  await transporter.sendMail({
    from,
    to,
    replyTo: `"${safeName}" <${safeEmail}>`,
    subject: leadSubject,
    text: leadText,
    html: leadHtml,
  });

  try {
    await transporter.sendMail({
      from,
      to: safeEmail,
      replyTo: to,
      subject: replySubject,
      text: replyText,
      html: replyHtml,
    });
    return { autoReplySent: true };
  } catch (err) {
    console.warn("[mailer] Customer auto-reply failed:", err);
    return { autoReplySent: false };
  }
}
