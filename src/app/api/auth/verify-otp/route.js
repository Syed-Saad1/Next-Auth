import { verifyOtpController } from "@/controllers/auth.controller";

export async function POST(request) {
  return verifyOtpController(request);
}
