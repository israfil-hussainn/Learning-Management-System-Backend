import sendEmail from "./sendEmail.js";

// Message for the New Account Creation

export const SignupCompleteMessage = (name, email) => {
  const subject = "🎉 Welcome to ZeroByte Your Account is Ready";

  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e2e2; border-radius: 10px; background-color: #f9f9f9;">
    <h1 style="color:rgb(104, 71, 226); text-align: center; font-family: impact">Welcome to ZeroByte</h1>
    <h1 style="color: #4CAF50; text-align: center; font-family: Gill Sans">Mr. ${name}</h1>
    <p>Hi ${name},</p>
    <p>Thank you for registering at <strong>Zero-Byte</strong>. We’re thrilled to have you onboard. Your account, ${email} is now active and ready to use.</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/home" 
         style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
        Continue to Your Account
      </a>
    </p>

    <p>If you have any questions, feel free to reply to this email. We’re always happy to help!</p>

    <p style="margin-top: 40px;">Cheers,<br><strong>The ZeroByte</strong></p>
    
    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
    <p style="font-size: 12px; color: #888;">If you did not sign up for ZeroByte, please ignore this email.</p>
  </div>
  `;

  sendEmail(email, subject, htmlMessage);
};

// Message for the Reset nPAssword Token

export const ForgotPasswordMessage = (name, email, resetLink) => {
  const subject = "🔒 Reset your password";

  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e2e2; border-radius: 10px; background-color: #f9f9f9;">
    <h2 style="color: #FF6F61; text-align: center;">Password Reset Request</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your MyApp account password. Click the button below to reset it:</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" 
        target="_blank"
   rel="noopener noreferrer"
         style="background-color: #FF6F61; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
        Reset Password
      </a>
    </p>

    <p>If you did not request a password reset, you can safely ignore this email.</p>

    <p style="margin-top: 40px;">Cheers,<br><strong>The My LMS Team</strong></p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
    <p style="font-size: 12px; color: #888;">This link will expire in 15 minutes.</p>
  </div>
  `;

  // Send email
  sendEmail(email, subject, htmlMessage);
};

export const EmailVerificationMessage = (name, email, verifyLink) => {
  const subject = "✅ Verify your email";

  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
    <h2 style="text-align:center; margin: 0; color: #4f46e5;">Email Verification</h2>
    <p style="margin-top: 14px;">Hi ${name || "there"},</p>
    <p>Thanks for signing up. Please verify your email to activate your account.</p>

    <div style="text-align: center; margin: 26px 0;">
      <a href="${verifyLink}"
        target="_blank"
        rel="noopener noreferrer"
        style="background: #4f46e5; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 10px; font-weight: 700; display: inline-block;">
        Verify Email
      </a>
    </div>

    <p style="font-size: 13px; color: #475569;">If you didn’t create this account, you can ignore this email.</p>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />
    <p style="font-size: 12px; color: #64748b;">This verification link expires in 30 minutes.</p>
  </div>
  `;

  sendEmail(email, subject, htmlMessage);
};

export const CoursePurchaseSuccessMessage = ({
  name,
  email,
  courseName,
  amount,
  currency,
  orderId,
  paymentId,
  courseUrl,
  purchasedAt,
}) => {
  const subject = "🎉 Purchase successful — Course access unlocked";

  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; max-width: 680px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
    <h2 style="margin: 0; color: #16a34a; text-align: center;">Payment Successful</h2>
    <p style="margin-top: 14px;">Hi ${name || "there"},</p>
    <p>Your purchase was successful. Your course access is now active.</p>

    <div style="margin: 18px 0; padding: 14px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0;">
      <p style="margin: 0; font-weight: 700;">${courseName || "Course"}</p>
      <p style="margin: 6px 0 0; color: #334155;">Amount: <strong>${currency || "INR"} ${amount}</strong></p>
      <p style="margin: 6px 0 0; color: #334155;">Order ID: <strong>${orderId || "-"}</strong></p>
      <p style="margin: 6px 0 0; color: #334155;">Payment ID: <strong>${paymentId || "-"}</strong></p>
      <p style="margin: 6px 0 0; color: #334155;">Date: <strong>${purchasedAt || "-"}</strong></p>
    </div>

    ${
      courseUrl
        ? `<div style="text-align:center; margin: 22px 0;">
            <a href="${courseUrl}" style="background:#0ea5e9; color:#ffffff; padding: 12px 20px; text-decoration:none; border-radius: 10px; font-weight: 700; display:inline-block;">
              Open Course
            </a>
          </div>`
        : ""
    }

    <p style="font-size: 12px; color: #64748b;">If you didn’t authorize this payment, please contact support immediately.</p>
  </div>
  `;

  sendEmail(email, subject, htmlMessage);
};