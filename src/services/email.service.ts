
import "dotenv/config";
import nodemailer from "nodemailer";

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  SMTP_FROM,
} = process.env;

if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
  throw new Error("Gmail SMTP configuration is incomplete");
}

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  secure: Number(SMTP_PORT) === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// Verify SMTP connection
export async function verifyEmailConnection(): Promise<void> {
  await transporter.verify();
  console.log("Gmail SMTP connection established");
}

// Send signup verification OTP
export async function sendVerificationOtp(
  email: string,
  otp: string
): Promise<void> {
  await transporter.sendMail({
    from: SMTP_FROM,
    to: email,
    subject: "LinkScale - Email Verification",
    text: `Your LinkScale verification OTP is ${otp}. It expires in 5 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Welcome to LinkScale!</h2>
        <p>Use the following OTP to verify your email address:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This OTP expires in <strong>5 minutes</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
}
