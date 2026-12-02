"use client";

import { FormEvent, useState } from "react";
import { CalendarDays } from "lucide-react";
import type { Reservation } from "@/lib/catalog";

export default function MyReservationsPage() {
  const [phone, setPhone] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setSearched(true);
    try {
      const response = await fetch(`/api/reservations?phone=${encodeURIComponent(phone)}`, { cache: "no-store" });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result
          ? String(result.error)
          : "Rezervimet nuk mund të ngarkohen.";
        throw new Error(message);
      }
      setReservations(result as Reservation[]);
    } catch (cause) {
      setReservations([]);
      setError(cause instanceof Error ? cause.message : "Rezervimet nuk mund të ngarkohen.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="page-title"><span className="eyebrow dark"><CalendarDays size={14} style={{verticalAlign:"middle", marginRight:7}} />Historiku im</span><h1>Rezervimet e mia</h1><p>Shëno numrin e telefonit të përdorur në rezervim për t’i parë rezervimet nga çdo pajisje.</p></div>
        <form className="form-card phone-search" onSubmit={search}>
          <div className="field"><label htmlFor="lookupPhone">Numri i telefonit</label><input id="lookupPhone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="P.sh. 044 123 456" required /></div>
          <button className="button primary" type="submit" disabled={loading}>{loading ? "Po kërkohet..." : "Gjej rezervimet"}</button>
        </form>
        {error && <p className="form-error" role="alert">{error}</p>}
        {searched && !loading && !error && reservations.length === 0 && <div className="empty-state">Nuk u gjetën rezervime për këtë numër.</div>}
        {reservations.length > 0 && (
          <div className="reservation-grid lookup-results">
            {reservations.map((reservation) => (
              <article className="reservation-card" key={reservation.id}>
                <div><h3>{reservation.service}</h3><div className="reservation-meta"><strong>{reservation.firstName} {reservation.lastName}</strong><br />{reservation.carModel}<br />{reservation.date} në orën {reservation.time}<br />Tel: {reservation.phone}</div></div>
                <span className={`status ${reservation.status}`}>{reservation.status}</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
