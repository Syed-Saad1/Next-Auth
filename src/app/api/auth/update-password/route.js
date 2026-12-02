import { updatePasswordController } from "@/controllers/auth.controller";

export async function PATCH(request) {
  return updatePasswordController(request);
}
