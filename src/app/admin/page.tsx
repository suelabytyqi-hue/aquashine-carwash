"use client";

import { FormEvent, useEffect, useState } from "react";
import { Settings } from "lucide-react";
import type { Reservation, ReservationStatus } from "@/lib/catalog";

const statuses: ReservationStatus[] = ["Në pritje", "Pranuar", "Refuzuar", "Përfunduar"];

export default function AdminPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadReservations() {
    try {
      const response = await fetch("/api/reservations?admin=1", { cache: "no-store" });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result
          ? String(result.error)
          : "Rezervimet nuk mund të ngarkohen.";
        throw new Error(message);
      }
      setReservations(result as Reservation[]);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Nuk mund të ngarkoheshin rezervimet. Kontrollo lidhjen dhe provo përsëri.");
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;
        if (response.ok) {
          setAuthenticated(true);
          await loadReservations();
        } else {
          const result: unknown = await response.json();
          if (response.status === 503 && typeof result === "object" && result !== null && "error" in result) {
            setError(String(result.error));
          }
        }
      })
      .catch(() => {
        if (active) setError("Nuk mund të kontrollohet hyrja e pronarit.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    const interval = window.setInterval(() => { void loadReservations(); }, 20000);
    return () => window.clearInterval(interval);
  }, [authenticated]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result
          ? String(result.error)
          : "Hyrja nuk u krye.";
        throw new Error(message);
      }
      setAuthenticated(true);
      setPassword("");
      await loadReservations();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Hyrja nuk u krye.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setReservations([]);
  }

  async function updateStatus(id: string, status: ReservationStatus) {
    setError("");
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result
          ? String(result.error)
          : "Statusi nuk mund të ruhet.";
        throw new Error(message);
      }
      setReservations((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Statusi nuk mund të ruhet.");
    }
  }

  return (
    <div className="page-wrap">
      <div className="container admin-shell">
        <div className="page-title"><span className="eyebrow dark"><Settings size={14} style={{verticalAlign:"middle", marginRight:7}} />Menaxhim</span><h1>Paneli i pronarit</h1><p>Shiko kërkesat dhe ndrysho statusin e rezervimeve.</p></div>
        {checking ? <div className="empty-state">Po kontrollohet hyrja...</div> : !authenticated ? (
          <form className="form-card admin-login" onSubmit={login}>
            <div className="field"><label htmlFor="adminPassword">Fjalëkalimi i pronarit</label><input id="adminPassword" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary" type="submit" disabled={loading}>{loading ? "Po verifikohet..." : "Hyr në panel"}</button>
          </form>
        ) : (
          <>
            <div className="admin-actions"><button className="button ghost admin-logout" type="button" onClick={logout}>Dil nga paneli</button></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {reservations.length === 0 ? <div className="empty-state">Nuk ka kërkesa rezervimi për momentin.</div> : (
          <div className="admin-grid">
            {reservations.map((reservation) => (
              <article className="admin-card" key={reservation.id}>
                <div><h3>{reservation.firstName} {reservation.lastName}</h3><p><strong>Veturë:</strong> {reservation.carModel}</p></div>
                <div><p><strong>Shërbimi:</strong> {reservation.service}</p><p>{reservation.date} • {reservation.time} • {reservation.phone}</p></div>
                <select className="status-select" value={reservation.status} aria-label={`Statusi për ${reservation.firstName}`} onChange={(event) => updateStatus(reservation.id, event.target.value as ReservationStatus)}>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </article>
            ))}
          </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
