import crypto from "node:crypto";

export const generateOTP = () => {
  return crypto.randomInt(0, 1000000).toString().padStart(6, "0");
};

export const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

export const compareOTP = (otp, codeHash) => {
  const inputHash = Buffer.from(hashOTP(otp), "hex");
  const storedHash = Buffer.from(codeHash, "hex");

  if (inputHash.length !== storedHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(inputHash, storedHash);
};

export const getOTPExpiry = () => {
  return new Date(Date.now() + 5 * 60 * 1000);
};
