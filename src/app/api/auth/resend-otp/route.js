import { resendOtpController } from "@/controllers/auth.controller";

export async function POST(request) {
  return resendOtpController(request);
}
