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
      <a href="http://localhost:5173/home" 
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
  const subject = "🔒 Reset ZeroByte Password";

  const htmlMessage = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e2e2; border-radius: 10px; background-color: #f9f9f9;">
    <h2 style="color: #FF6F61; text-align: center;">Password Reset Request</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your MyApp account password. Click the button below to reset it:</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" 
         style="background-color: #FF6F61; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
        Reset Password
      </a>
    </p>

    <p>If you did not request a password reset, you can safely ignore this email.</p>

    <p style="margin-top: 40px;">Cheers,<br><strong>The MyApp Team</strong></p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
    <p style="font-size: 12px; color: #888;">This link will expire in 30 minutes.</p>
  </div>
  `;

  // Send email
  sendEmail(email, subject, htmlMessage);
};