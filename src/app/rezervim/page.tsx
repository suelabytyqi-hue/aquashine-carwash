"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarCheck } from "lucide-react";

function ReservationForm() {
  const searchParams = useSearchParams();
  const [services, setServices] = useState<{ id: number; name: string }[]>([]);
  const [selectedService, setSelectedService] = useState(searchParams.get("service") || "");
  const today = useMemo(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }, []);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/services", { cache: "no-store" })
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!response.ok) {
          const message = typeof result === "object" && result !== null && "error" in result
            ? String(result.error)
            : "Shërbimet nuk mund të ngarkohen.";
          throw new Error(message);
        }
        const available = result as { id: number; name: string }[];
        setServices(available);
        setSelectedService((current) => available.some((item) => item.name === current) ? current : (available[0]?.name || ""));
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Shërbimet nuk mund të ngarkohen."));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setSuccess("");
    if (!navigator.onLine) {
      setError("Për të regjistruar rezervimin në databazë nevojitet lidhje me internetin.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries()) as Record<string, string>;

    if (Object.values(data).some((value) => !value.trim())) {
      setError("Plotëso të gjitha fushat e formularit.");
      return;
    }
    if (data.phone.replace(/[^0-9]/g, "").length < 8) {
      setError("Shëno një numër telefoni të vlefshëm.");
      return;
    }
    if (data.date < today) {
      setError("Data e rezervimit nuk mund të jetë në të kaluarën.");
      return;
    }
    if (data.date === today) {
      const [hours, minutes] = data.time.split(":").map(Number);
      const selectedTime = new Date();
      selectedTime.setHours(hours, minutes, 0, 0);
      if (selectedTime <= new Date()) {
        setError("Zgjidh një orë që është ende në dispozicion.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result
          ? String(result.error)
          : "Rezervimi nuk mund të ruhet.";
        throw new Error(message);
      }
      formElement.reset();
      setSuccess("Rezervimi u ruajt në databazë! Për ta parë në ‘Rezervimet e mia’, përdor të njëjtin numër telefoni.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Nuk u lidh dot me databazën. Provo përsëri.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="page-title"><span className="eyebrow dark"><CalendarCheck size={14} style={{verticalAlign:"middle", marginRight:7}} />Rezervim online</span><h1>Rezervo një termin</h1><p>Zgjidh shërbimin, datën dhe orën që të përshtaten.</p></div>
        <form className="form-card" onSubmit={submit}>
          <div className="form-grid">
            <div className="field"><label htmlFor="firstName">Emri</label><input id="firstName" name="firstName" placeholder="P.sh. Arben" required /></div>
            <div className="field"><label htmlFor="lastName">Mbiemri</label><input id="lastName" name="lastName" placeholder="P.sh. Hoxha" required /></div>
            <div className="field"><label htmlFor="phone">Numri i telefonit</label><input id="phone" name="phone" type="tel" placeholder="P.sh. 044 123 456" required /></div>
            <div className="field"><label htmlFor="carModel">Modeli i veturës</label><input id="carModel" name="carModel" placeholder="P.sh. Volkswagen Golf" required /></div>
            <div className="field"><label htmlFor="service">Shërbimi</label><select id="service" name="service" value={selectedService} onChange={(event) => setSelectedService(event.target.value)} required><option value="" disabled>Zgjidh shërbimin</option>{services.map((service) => <option key={service.id}>{service.name}</option>)}</select></div>
            <div className="field"><label htmlFor="date">Data e rezervimit</label><input id="date" name="date" type="date" min={today} required /></div>
            <div className="field full"><label htmlFor="time">Ora e rezervimit</label><select id="time" name="time" defaultValue="" required><option value="" disabled>Zgjidh orën</option>{["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"].map((time) => <option key={time}>{time}</option>)}</select></div>
            {error && <p className="form-error full" role="alert">{error}</p>}
            {success && <p className="form-success full" role="status">{success}</p>}
            <div className="submit-row"><button className="button primary" type="submit" disabled={submitting || services.length === 0}>{submitting ? "Po ruhet..." : "Konfirmo rezervimin"}</button></div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense fallback={<div className="page-wrap"><div className="container"><p>Po ngarkohet formulari...</p></div></div>}>
      <ReservationForm />
    </Suspense>
  );
}
