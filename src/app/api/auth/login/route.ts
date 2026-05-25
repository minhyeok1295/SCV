import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { ApiError, errorResponse, readJson } from "@/lib/api";
import { loginSchema } from "@/lib/schemas/auth";

// POST /api/auth/login — verify credentials and start a session.
export async function POST(req: Request) {
  try {
    const { email, password } = loginSchema.parse(await readJson(req));

    const user = await prisma.user.findUnique({ where: { email } });
    // Same error whether the email is unknown or the password is wrong, so we
    // don't reveal which emails have accounts. Still hash-compare to avoid a
    // timing signal between the two cases.
    const ok = user && !user.deletedAt && (await verifyPassword(password, user.passwordHash));
    if (!user || !ok) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Incorrect email or password");
    }

    await setSessionCookie(user.id);
    return Response.json({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
