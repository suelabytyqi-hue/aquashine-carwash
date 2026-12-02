"use client";

import Link from "next/link";
import { ArrowRight, CarFront, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

type Service = {
  id: number;
  name: string;
  priceLabel: string;
  description: string;
};

const icons = [CarFront, Sparkles, ShieldCheck];

export default function ServicesSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateConnection = () => setOffline(!navigator.onLine);
    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);

    fetch("/api/services", { cache: "no-store" })
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!response.ok) {
          const message = typeof result === "object" && result !== null && "error" in result
            ? String(result.error)
            : "Shërbimet nuk mund të ngarkohen.";
          throw new Error(message);
        }
        setServices(result as Service[]);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Shërbimet nuk mund të ngarkohen."));

    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  return (
    <section className="section" id="sherbimet">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow dark">Shërbimet tona</span>
          <h2>Zgjedh kujdesin që i nevojitet veturës</h2>
          <p>Çmimet janë shembullore dhe mund të përditësohen sipas shërbimit real.</p>
        </div>
        {offline && <p className="offline-note" role="status">Je offline. Po shfaqen shërbimet e fundit të ruajtura në këtë pajisje. Për rezervim nevojitet interneti.</p>}
        {error ? <p className="form-error" role="status">{error}</p> : services.length === 0 ? (
          <p className="empty-state">Po ngarkohen shërbimet...</p>
        ) : (
          <div className="service-grid">
            {services.map((service, index) => {
              const Icon = icons[index % icons.length];
              return (
                <article className="service-card" key={service.id}>
                  <div className={`service-icon icon-${(index % icons.length) + 1}`}><Icon /></div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <div className="service-bottom">
                    <strong>{service.priceLabel}</strong>
                    <Link href={`/rezervim?service=${encodeURIComponent(service.name)}`} aria-label={`Rezervo ${service.name}`}><ArrowRight /></Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
