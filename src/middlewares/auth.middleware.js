import { auth } from "@/auth";

export const getCurrentUser = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  return {
    user: session.user,
  };
};
export const requireAuth = async () => {
  const auth = await getCurrentUser();

  if (!auth) {
    throw new Error("UNAUTHORIZED");
  }

  return auth;
};
