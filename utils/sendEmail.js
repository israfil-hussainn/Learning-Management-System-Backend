import nodemailer from "nodemailer";
import https from "node:https";

const sendWithBrevoApi = async (email, subject, htmlContent) => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY is missing");

  const fromEmail =
    process.env.BREVO_FROM_EMAIL ||
    process.env.BREVO_SENDER ||
    process.env.BREVO_SENDER_EMAIL ||
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM_EMAIL;

  const fromName =
    process.env.BREVO_FROM_NAME ||
    process.env.BREVO_SENDER_NAME ||
    process.env.EMAIL_FROM_NAME ||
    "My LMS";

  if (!fromEmail) {
    throw new Error("Missing sender email (set BREVO_FROM_EMAIL or SMTP_FROM_EMAIL)");
  }

  const payload = JSON.stringify({
    sender: { email: fromEmail, name: fromName },
    to: [{ email }],
    subject,
    htmlContent,
  });

  const options = {
    hostname: "api.brevo.com",
    path: "/v3/smtp/email",
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      "content-length": Buffer.byteLength(payload),
    },
  };

  return await new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          return resolve(body);
        }
        return reject(
          new Error(
            `Brevo API error ${res.statusCode}: ${body || res.statusMessage || "Unknown"}`
          )
        );
      });
    });

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
};

const sendWithSmtp = async (email, subject, html) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_PORT) === "465",
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return await transporter.sendMail({
    from: `\"${process.env.EMAIL_FROM_NAME || "My LMS"}\" <${process.env.SMTP_FROM_EMAIL}>`,
    to: email,
    subject,
    html,
  });
};

const sendEmail = async (email, subject, message) => {
  try {
    if (process.env.BREVO_API_KEY) {
      await sendWithBrevoApi(email, subject, message);
      return;
    }

    const info = await sendWithSmtp(email, subject, message);
    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Email sending failed:", err);
  }
};

export default sendEmail;
