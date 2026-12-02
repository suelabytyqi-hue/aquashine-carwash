import { isValidAdminSession } from "@/lib/admin-auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

const TIMES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const clean = value.trim();
  return clean.length > 0 && clean.length <= maxLength ? clean : null;
}

function getPostgresCode(error: unknown) {
  return isRecord(error) && typeof error.code === "string" ? error.code : null;
}

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ error: "Databaza nuk është konfiguruar ende." }, { status: 503 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("admin") === "1") {
    if (!isValidAdminSession(request.headers.get("cookie"))) {
      return Response.json({ error: "Hyrja e pronarit kërkohet." }, { status: 401 });
    }

    try {
      const sql = getSql();
      const reservations = await sql`
        SELECT r.id, r.first_name AS "firstName", r.last_name AS "lastName",
               r.phone, r.car_model AS "carModel", s.name AS service,
               to_char(r.appointment_date, 'YYYY-MM-DD') AS date,
               to_char(r.appointment_time, 'HH24:MI') AS time,
               r.status, r.created_at AS "createdAt"
        FROM reservations r
        JOIN services s ON s.id = r.service_id
        ORDER BY r.appointment_date, r.appointment_time
      `;
      return Response.json(reservations, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      console.error("Could not load owner reservations from Neon.", error);
      return Response.json({ error: "Rezervimet nuk mund të ngarkohen nga databaza." }, { status: 503 });
    }
  }

  const phone = url.searchParams.get("phone")?.replace(/\D/g, "") || "";
  if (phone.length < 8 || phone.length > 15) {
    return Response.json({ error: "Shëno numrin e telefonit me 8 deri në 15 shifra." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const reservations = await sql`
      SELECT r.id, r.first_name AS "firstName", r.last_name AS "lastName",
             r.phone, r.car_model AS "carModel", s.name AS service,
             to_char(r.appointment_date, 'YYYY-MM-DD') AS date,
             to_char(r.appointment_time, 'HH24:MI') AS time,
             r.status, r.created_at AS "createdAt"
      FROM reservations r
      JOIN services s ON s.id = r.service_id
      WHERE regexp_replace(r.phone, '[^0-9]', '', 'g') = ${phone}
      ORDER BY r.appointment_date DESC, r.appointment_time DESC
    `;
    return Response.json(reservations, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load customer reservations from Neon.", error);
    return Response.json({ error: "Rezervimet nuk mund të ngarkohen nga databaza." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ error: "Databaza nuk është konfiguruar ende." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Të dhënat e formularit nuk janë të vlefshme." }, { status: 400 });
  }
  if (!isRecord(body)) {
    return Response.json({ error: "Të dhënat e formularit nuk janë të vlefshme." }, { status: 400 });
  }

  const firstName = getText(body.firstName, 80);
  const lastName = getText(body.lastName, 80);
  const phone = getText(body.phone, 32);
  const carModel = getText(body.carModel, 100);
  const service = getText(body.service, 100);
  const date = getText(body.date, 10);
  const time = getText(body.time, 5);
  const phoneDigits = phone?.replace(/\D/g, "") || "";

  if (!firstName || !lastName || !phone || !carModel || !service || !date || !time) {
    return Response.json({ error: "Plotëso të gjitha fushat e formularit." }, { status: 400 });
  }
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return Response.json({ error: "Shëno një numër telefoni të vlefshëm." }, { status: 400 });
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date ||
    !TIMES.includes(time)
  ) {
    return Response.json({ error: "Zgjidh datë dhe orë të vlefshme." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const inserted = await sql`
      INSERT INTO reservations (first_name, last_name, phone, car_model, service_id, appointment_date, appointment_time)
      SELECT ${firstName}, ${lastName}, ${phone}, ${carModel}, s.id, ${date}::date, ${time}::time
      FROM services s
      WHERE s.name = ${service} AND s.is_active = true
      AND ${date}::date >= (now() AT TIME ZONE 'Europe/Belgrade')::date
      AND ((${date}::date + ${time}::time) AT TIME ZONE 'Europe/Belgrade') > now()
      RETURNING id
    `;
    if (inserted.length === 0) {
      return Response.json({ error: "Shërbimi nuk është aktiv në databazë ose termini ka kaluar." }, { status: 400 });
    }
    return Response.json({ id: inserted[0].id }, { status: 201 });
  } catch (error) {
    if (getPostgresCode(error) === "23505") {
      return Response.json({ error: "Ky termin sapo u rezervua. Zgjidh një datë ose orë tjetër." }, { status: 409 });
    }
    console.error("Could not create reservation in Neon.", error);
    return Response.json({ error: "Rezervimi nuk mund të ruhet në databazë." }, { status: 503 });
  }
}
