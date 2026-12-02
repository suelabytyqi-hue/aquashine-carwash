import { getSql, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return Response.json({ error: "Databaza nuk është konfiguruar ende." }, { status: 503 });
  }

  try {
    const sql = getSql();
    const services = await sql`
      SELECT id, name, price_label AS "priceLabel", description
      FROM services
      WHERE is_active = true
      ORDER BY id
    `;
    return Response.json(services, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load services from Neon.", error);
    return Response.json({ error: "Shërbimet nuk mund të ngarkohen. Kontrollo lidhjen me databazën." }, { status: 503 });
  }
}
