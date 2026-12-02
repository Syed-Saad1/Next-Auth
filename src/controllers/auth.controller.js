import { NextResponse } from "next/server";
import {
  forgotPassword,
  registerUser,
  resetPassword,
  updatePassword,
} from "@/services/auth.service";
import {
  forgotPasswordSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  verifyOtpSchema,
} from "@/validations/auth.validation";
import { unstable_rethrow } from "next/navigation";
import { signOut } from "@/auth";
import { verifyEmail } from "@/services/auth.service";
import { resendOTP } from "@/services/auth.service";
import { requireAuth } from "@/middlewares/auth.middleware";
import { isAuthError } from "@/utils/auth-error";
export async function registerController(request) {
  try {
    const body = await request.json();

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    const user = await registerUser(result.data);

    return NextResponse.json(
      {
        success: true,
        message: "OTP generated. Verification pending.",
        data: user,
      },
      { status: 202 },
    );
  } catch (error) {
    if (error.message === "EMAIL_ALREADY_EXISTS" || error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message: "Email already exists",
        },
        { status: 409 },
      );
    }

    if (error.message === "SMTP_NOT_CONFIGURED") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Account created, but SMTP is not configured. Configure mail settings, then resend verification.",
        },
        { status: 503 },
      );
    }

    if (error.message === "EMAIL_DELIVERY_FAILED") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Account created, but the verification email could not be sent. Please retry verification.",
        },
        { status: 503 },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 },
      );
    }

    console.error("Register error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function verifyOtpController(request) {
  try {
    const body = await request.json();

    const result = verifyOtpSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    const user = await verifyEmail(result.data);

    return NextResponse.json(
      {
        success: true,
        message: "Registration completed successfully",
        data: user,
      },
      { status: 200 },
    );
  } catch (error) {
    const errors = {
      USER_NOT_FOUND: [404, "User not found"],
      EMAIL_ALREADY_VERIFIED: [409, "Email already verified"],
      OTP_NOT_FOUND: [400, "OTP not found"],
      OTP_ALREADY_USED: [400, "OTP already used"],
      OTP_EXPIRED: [400, "OTP expired"],
      INVALID_OTP: [400, "Invalid OTP"],
      MAX_ATTEMPTS_REACHED: [429, "Maximum attempts reached"],
      OTP_NOT_AVAILABLE: [409, "OTP no longer available"],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return NextResponse.json({ success: false, message }, { status });
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 },
      );
    }

    console.error("OTP verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function resendOtpController(request) {
  try {
    const body = await request.json();

    const result = resendOtpSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    await resendOTP(result.data);

    return NextResponse.json(
      {
        success: true,
        message: "New OTP generated successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    const errors = {
      USER_NOT_FOUND: [404, "User not found"],
      EMAIL_ALREADY_VERIFIED: [409, "Email already verified"],
      SMTP_NOT_CONFIGURED: [503, "SMTP is not configured"],
      EMAIL_DELIVERY_FAILED: [
        503,
        "Email could not be sent. Please try again.",
      ],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return NextResponse.json({ success: false, message }, { status });
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 },
      );
    }

    console.error("Resend OTP error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function forgotPasswordController(request) {
  try {
    const body = await request.json();

    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    await forgotPassword(result.data);

    return NextResponse.json(
      {
        success: true,
        message: "If eligible, password reset instructions have been sent.",
      },
      { status: 200 },
    );
  } catch (error) {
    if (
      error.message === "SMTP_NOT_CONFIGURED" ||
      error.message === "EMAIL_DELIVERY_FAILED"
    ) {
      return NextResponse.json(
        {
          success: true,
          message: "If eligible, password reset instructions have been sent.",
        },
        { status: 200 },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    console.error("Forgot password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function resetPasswordController(request) {
  try {
    const body = await request.json();

    const result = resetPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    await resetPassword(result.data);
    await signOut({ redirect: false });

    return NextResponse.json(
      {
        success: true,
        message: "Password reset successfully. Please sign in again.",
      },
      { status: 200 },
    );
  } catch (error) {
    const errors = {
      INVALID_RESET_REQUEST: [400, "Invalid reset request"],
      OTP_NOT_FOUND: [400, "OTP not found"],
      OTP_EXPIRED: [400, "OTP expired"],
      OTP_ALREADY_USED: [400, "OTP already used"],
      INVALID_OTP: [400, "Invalid OTP"],
      MAX_ATTEMPTS_REACHED: [429, "Maximum attempts reached"],
      OTP_NOT_AVAILABLE: [409, "OTP no longer available"],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return NextResponse.json({ success: false, message }, { status });
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    console.error("Reset password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function updatePasswordController(request) {
  try {
    const body = await request.json();

    const result = updatePasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    const { user } = await requireAuth();
    await updatePassword({ ...result.data, userId: user.id });
    await signOut({ redirect: false });

    return NextResponse.json(
      {
        success: true,
        message: "Password updated. Please sign in again.",
      },
      { status: 200 },
    );
  } catch (error) {
    const errors = {
      INVALID_CREDENTIALS: [401, "Invalid email or password"],
      EMAIL_NOT_VERIFIED: [403, "Please verify your email"],
      SAME_PASSWORD: [400, "New password must be different"],
      PASSWORD_CHANGED: [409, "Password changed. Please try again"],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return NextResponse.json({ success: false, message }, { status });
    }

    if (isAuthError(error)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    console.error("Update password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
export async function getMeController() {
  try {
    const { user } = await requireAuth();

    return NextResponse.json(
      {
        success: true,
        message: "User retrieved successfully",
        data: user,
      },
      { status: 200 },
    );
  } catch (error) {
    if (isAuthError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }
    unstable_rethrow(error);

    console.error("Get current user error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
