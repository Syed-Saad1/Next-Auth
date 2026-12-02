import prisma from "@/lib/prisma";
import { generateOTP, hashOTP, compareOTP, getOTPExpiry } from "@/utils/otp";
import { sendOtpEmail } from "@/services/email.service";
const MAX_ATTEMPTS = 5;
export const createOTP = async ({ userId, purpose }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const otp = generateOTP();
  const codeHash = hashOTP(otp);
  const expiresAt = getOTPExpiry();

  const record = await prisma.$transaction(
    async (tx) => {
      await tx.oTP.updateMany({
        where: {
          userId,
          purpose,
          OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
        },
        data: {
          usedAt: new Date(),
          debugCode: null,
        },
      });

      return tx.oTP.create({
        data: {
          userId,
          purpose,
          codeHash,
          debugCode: process.env.NODE_ENV === "development" ? otp : null,
          expiresAt,
          usedAt: null,
          attempts: 0,
        },
      });
    },
    {
      maxWait: 5000,
      timeout: 15000,
    },
  );

  try {
    await sendOtpEmail({
      to: user.email,
      name: user.name,
      otp,
      purpose,
      expiresAt,
    });
  } catch (error) {
    await prisma.oTP.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date(), debugCode: null },
    });
    throw error;
  }

  return { expiresAt };
};
export const verifyOTP = async ({ userId, otp, purpose }) => {
  const record = await prisma.oTP.findFirst({
    where: {
      userId,
      purpose,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!record) {
    throw new Error("OTP_NOT_FOUND");
  }

  if (record.usedAt) {
    throw new Error("OTP_ALREADY_USED");
  }

  if (record.expiresAt <= new Date()) {
    throw new Error("OTP_EXPIRED");
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    throw new Error("MAX_ATTEMPTS_REACHED");
  }

  const isValid = compareOTP(otp, record.codeHash);

  if (!isValid) {
    await prisma.oTP.updateMany({
      where: {
        id: record.id,
        usedAt: null,
        attempts: { lt: MAX_ATTEMPTS },
        expiresAt: { gt: new Date() },
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new Error("INVALID_OTP");
  }

  return record;
};
export const consumeOTP = async (tx, otpId) => {
  const result = await tx.oTP.updateMany({
    where: {
      id: otpId,
      usedAt: null,
      expiresAt: { gt: new Date() },
      attempts: { lt: MAX_ATTEMPTS },
    },
    data: {
      usedAt: new Date(),
      debugCode: null,
    },
  });

  if (result.count !== 1) {
    throw new Error("OTP_NOT_AVAILABLE");
  }
};
