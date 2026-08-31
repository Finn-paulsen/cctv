import { AlertTriangle, ArrowLeft, Radio } from "lucide-react";
import { Link } from "wouter";

/** Watchfloor reminder: even exception states use graphite panels, mono diagnostics, restrained red, and lime recovery. */
export default function NotFound() {
  return (
    <main className="watchfloor-error-shell">
      <header className="topbar error-topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><span className="error-brand-eye" /></div>
          <div><div className="brand-name">WATCHFLOOR</div><div className="brand-subline">CONTROL ROOM / 01</div></div>
        </div>
        <div className="connection-state"><span className="live-indicator" />SYSTEM NOMINAL</div>
      </header>
      <section className="error-stage">
        <div className="error-panel">
          <div className="error-panel-top"><span><Radio size={12} /> ROUTE DIAGNOSTICS</span><span>ERR–404</span></div>
          <div className="error-panel-body">
            <div className="error-glyph"><AlertTriangle size={23} /></div>
            <div className="error-kicker">SIGNAL NOT FOUND</div>
            <h1>Diese Ansicht ist nicht registriert.</h1>
            <p>Der angeforderte Leitstellenpfad liefert keinen gültigen Feed. Kehre zur aktiven Kameraübersicht zurück.</p>
            <div className="error-readout"><span>CONDITION</span><strong>NO ROUTE / RECOVERABLE</strong><span className="error-dot" /></div>
            <Link href="/" className="error-recovery"><ArrowLeft size={15} /> Zur Kameraübersicht</Link>
          </div>
          <div className="error-panel-bottom"><span>WATCHFLOOR / LOCAL INSTANCE</span><span>BUILD 0.8.4</span></div>
        </div>
      </section>
    </main>
  );
}
