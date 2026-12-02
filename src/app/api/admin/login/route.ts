import { createAdminSession, isAdminAuthConfigured, verifyAdminPassword, ADMIN_COOKIE } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isAdminAuthConfigured()) {
    return Response.json({ error: "Konfiguro ADMIN_PASSWORD (të paktën 12 karaktere) dhe SESSION_SECRET (të paktën 32 karaktere)." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Kërkesa nuk është e vlefshme." }, { status: 400 });
  }

  const password = typeof body === "object" && body !== null && "password" in body
    ? (body as { password?: unknown }).password
    : null;
  if (typeof password !== "string" || password.length > 256 || !verifyAdminPassword(password)) {
    return Response.json({ error: "Fjalëkalimi nuk është i saktë." }, { status: 401 });
  }

  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const response = Response.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
  response.headers.append(
    "Set-Cookie",
    `${ADMIN_COOKIE}=${createAdminSession()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure}`,
  );
  return response;
}
