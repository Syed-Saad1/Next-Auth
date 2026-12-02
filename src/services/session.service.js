import prisma from "@/lib/prisma";

export const createSession = async ({ userId }) => {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const session = await prisma.session.create({
    data: {
      userId,
      expiresAt,
      revokedAt: null,
    },
  });

  return session;
};
export const verifySession = async ({ sessionId, userId }) => {
  const session = await prisma.session.findUnique({
    where: {
      id: sessionId,
    },
  });

  if (!session) {
    throw new Error("SESSION_NOT_FOUND");
  }

  if (session.userId !== userId) {
    throw new Error("INVALID_SESSION");
  }

  if (session.expiresAt <= new Date()) {
    throw new Error("SESSION_EXPIRED");
  }

  if (session.revokedAt !== null) {
    throw new Error("SESSION_REVOKED");
  }

  return session;
};
export const revokeSession = async ({ sessionId, userId }) => {
  const result = await prisma.session.updateMany({
    where: {
      id: sessionId,
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return result;
};
export const revokeAllSessions = async ({ userId }, client = prisma) => {
  const result = await client.session.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return result;
};
