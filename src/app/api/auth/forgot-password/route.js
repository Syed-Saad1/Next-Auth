import { forgotPasswordController } from "@/controllers/auth.controller";

export async function POST(request) {
  return await forgotPasswordController(request);
}
