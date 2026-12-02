import { ADMIN_COOKIE } from "@/lib/admin-auth";

export async function POST() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const response = Response.json({ authenticated: false });
  response.headers.append("Set-Cookie", `${ADMIN_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`);
  return response;
}
