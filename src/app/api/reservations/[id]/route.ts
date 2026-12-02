import { isValidAdminSession } from "@/lib/admin-auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import type { ReservationStatus } from "@/lib/catalog";

const STATUSES: ReservationStatus[] = ["Në pritje", "Pranuar", "Refuzuar", "Përfunduar"];

function getPostgresCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
    ? error.code
    : null;
}

export async function PATCH(request: Request, context: RouteContext<"/api/reservations/[id]">) {
  if (!isValidAdminSession(request.headers.get("cookie"))) {
    return Response.json({ error: "Hyrja e pronarit kërkohet." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return Response.json({ error: "Databaza nuk është konfiguruar ende." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Kërkesa nuk është e vlefshme." }, { status: 400 });
  }
  const status = typeof body === "object" && body !== null && "status" in body
    ? (body as { status?: unknown }).status
    : null;
  if (typeof status !== "string" || !STATUSES.includes(status as ReservationStatus)) {
    return Response.json({ error: "Statusi i zgjedhur nuk është i vlefshëm." }, { status: 400 });
  }

  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return Response.json({ error: "Rezervimi nuk u gjet." }, { status: 404 });
  }

  try {
    const sql = getSql();
    const updated = await sql`
      UPDATE reservations
      SET status = ${status}
      WHERE id = ${id}::uuid
      RETURNING id
    `;
    if (updated.length === 0) {
      return Response.json({ error: "Rezervimi nuk u gjet." }, { status: 404 });
    }
    return Response.json({ id });
  } catch (error) {
    if (getPostgresCode(error) === "23505") {
      return Response.json({ error: "Ky termin tashmë është zënë nga një rezervim tjetër." }, { status: 409 });
    }
    console.error("Could not update reservation status in Neon.", error);
    return Response.json({ error: "Statusi nuk mund të ruhet në databazë." }, { status: 503 });
  }
}
