import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { ApiError, errorResponse, readJson } from "@/lib/api";
import { registerSchema } from "@/lib/schemas/auth";

// POST /api/auth/register — create an account, then sign the user in.
export async function POST(req: Request) {
  try {
    const { email, password, displayName } = registerSchema.parse(await readJson(req));

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "EMAIL_TAKEN", "An account with this email already exists", {
        email: "That email is already registered",
      });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName: displayName?.trim() ? displayName.trim() : null,
      },
    });

    await setSessionCookie(user.id);
    return Response.json(
      { id: user.id, email: user.email, displayName: user.displayName },
      { status: 201 },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
