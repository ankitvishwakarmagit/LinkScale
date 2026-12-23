
import {
  randomInt,
  createHmac,
  timingSafeEqual,
} from "node:crypto";

export function generateOtp(): string {
  return randomInt(1000, 10000).toString();
}

export function hashOtp(otp: string): string {
  const secret = process.env.OTP_SECRET;

  if (!secret) {
    throw new Error("OTP_SECRET is not configured");
  }

  return createHmac("sha256", secret)
    .update(otp)
    .digest("hex");
}

export function verifyOtp(
  otp: string,
  storedHash: string
): boolean {
  if (!/^\d{4}$/.test(otp)) {
    return false;
  }

  const calculatedHash = hashOtp(otp);

  const calculatedBuffer = Buffer.from(calculatedHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  if (calculatedBuffer.length !== storedBuffer.length) {
    return false;
  }

  return timingSafeEqual(calculatedBuffer, storedBuffer);
}
