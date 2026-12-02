import { isAdminAuthConfigured, isValidAdminSession } from "@/lib/admin-auth";

export async function GET(request: Request) {
  if (!isAdminAuthConfigured()) {
    return Response.json({ error: "Konfiguro ADMIN_PASSWORD (të paktën 12 karaktere) dhe SESSION_SECRET (të paktën 32 karaktere)." }, { status: 503 });
  }

  if (!isValidAdminSession(request.headers.get("cookie"))) {
    return Response.json({ error: "Hyrja e pronarit kërkohet." }, { status: 401 });
  }

  return Response.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
}
