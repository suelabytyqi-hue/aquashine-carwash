import Link from "next/link";
import { ArrowRight, CarFront, Sparkles, ShieldCheck } from "lucide-react";
import ServicesSection from "@/components/ServicesSection";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="eyebrow">Kujdes i përkryer për veturën tuaj</span>
            <h1>Vetura juaj, <span>më e pastër</span> se kurrë.</h1>
            <p>Shërbime cilësore larjeje dhe pastrimi, me kujdes profesional dhe rezultate të dukshme.</p>
            <div className="hero-actions">
              <Link href="/rezervim" className="button primary">Rezervo një termin <ArrowRight size={19} /></Link>
              <Link href="#sherbimet" className="button ghost">Shiko shërbimet</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <div><ShieldCheck /><span><strong>Kujdes profesional</strong><small>Për çdo lloj veture</small></span></div>
          <div><Sparkles /><span><strong>Rezultat i shkëlqyer</strong><small>Detaje të pastra</small></span></div>
          <div><CarFront /><span><strong>Rezervim i thjeshtë</strong><small>Zgjidh termin tënd</small></span></div>
        </div>
      </section>

      <ServicesSection />

      <section className="cta-section">
        <div className="container cta-box">
          <div><span className="eyebrow">Gati për një larmi të freskët?</span><h2>Rezervo termin në pak minuta.</h2></div>
          <Link href="/rezervim" className="button light">Rezervo tani <ArrowRight size={19} /></Link>
        </div>
      </section>

      <footer><div className="container footer-inner"><div className="brand footer-brand"><span className="brand-mark">◉</span><span>Aqua<span>Shine</span></span></div><p>© 2026 AquaShine Car Wash</p></div></footer>
    </>
  );
}
