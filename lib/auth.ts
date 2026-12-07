import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export async function requireAdmin(): Promise<string> {
  const { userId, sessionClaims, redirectToSignIn } = await auth();

  if (!userId) {
    return redirectToSignIn();
  }

  if (sessionClaims?.metadata?.rol !== "ADMIN") {
    redirect("/unauthorized");
  }

  return userId;
}

export async function verifyAdminApi(): Promise<
  | { authorized: true; userId: string }
  | { authorized: false; status: 401 | 403; error: string }
> {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return { authorized: false, status: 401, error: "No autenticado" };
  }

  if (sessionClaims?.metadata?.rol !== "ADMIN") {
    return { authorized: false, status: 403, error: "Acceso denegado" };
  }

  return { authorized: true, userId };
}
