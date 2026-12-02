import { resetPasswordController } from "@/controllers/auth.controller";

export async function POST(request) {
  return resetPasswordController(request);
}
