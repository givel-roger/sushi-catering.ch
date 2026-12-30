import Image from "next/image";
import Link from "next/link";

export default function Datenschutz() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-border">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/logo-black.png" alt="Kaiten by Yorokobi" width={280} height={62} className="h-12 w-auto" />
          </Link>
          <div className="hidden sm:flex items-center gap-10 text-base text-muted">
            <Link href="/#angebot" className="hover:text-foreground transition-colors">Angebot</Link>
            <Link href="/#ablauf" className="hover:text-foreground transition-colors">Ablauf</Link>
            <Link href="/#referenzen" className="hover:text-foreground transition-colors">Referenzen</Link>
          </div>
          <Link href="/#anfrage" className="hidden sm:inline-block bg-accent hover:bg-accent-hover text-white px-7 py-3 text-sm tracking-[0.12em] uppercase transition-colors rounded-sm">
            Anfrage
          </Link>
        </div>
      </nav>

      <main className="max-w-[700px] mx-auto px-5 sm:px-10 py-20 pt-32">
        <h1 className="font-display text-4xl sm:text-5xl text-foreground mb-12">Datenschutzerklärung</h1>

        <div className="space-y-8 text-base text-muted leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Verantwortliche Stelle</h2>
            <p>
              Yorokobi AG<br />
              Habsburgerstrasse 48<br />
              6003 Luzern<br />
              E-Mail: <a href="mailto:info@yorokobi.ch" className="text-foreground underline">info@yorokobi.ch</a>
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Erhebung und Verwendung von Daten</h2>
            <p>
              Wenn Sie unser Kontaktformular nutzen, erheben wir die von Ihnen angegebenen Daten
              (Name, E-Mail-Adresse, Telefonnummer, Eventdatum, Anzahl Gäste, gewünschtes Paket
              und Nachricht). Diese Daten verwenden wir ausschliesslich zur Bearbeitung Ihrer
              Anfrage und zur Erstellung eines Angebots.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Rechtsgrundlage</h2>
            <p>
              Die Verarbeitung Ihrer Daten erfolgt auf Grundlage Ihrer Einwilligung
              (Art. 6 Abs. 1 lit. a DSGVO) sowie zur Durchführung vorvertraglicher Massnahmen
              (Art. 6 Abs. 1 lit. b DSGVO). In der Schweiz gilt zusätzlich das
              Bundesgesetz über den Datenschutz (DSG).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Speicherdauer</h2>
            <p>
              Ihre Daten werden nur so lange gespeichert, wie es für die Bearbeitung Ihrer
              Anfrage erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Weitergabe an Dritte</h2>
            <p>
              Ihre Daten werden nicht an Dritte weitergegeben, es sei denn, dies ist zur
              Vertragserfüllung erforderlich oder Sie haben ausdrücklich eingewilligt.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Ihre Rechte</h2>
            <p>
              Sie haben jederzeit das Recht auf Auskunft, Berichtigung, Löschung und
              Einschränkung der Verarbeitung Ihrer personenbezogenen Daten. Kontaktieren
              Sie uns dazu unter{" "}
              <a href="mailto:info@sushi-catering.ch" className="text-foreground underline">info@sushi-catering.ch</a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Cookies</h2>
            <p>
              Diese Website verwendet keine Tracking-Cookies und keine Analyse-Tools.
              Es werden nur technisch notwendige Cookies verwendet.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">SSL-Verschlüsselung</h2>
            <p>
              Diese Website nutzt aus Sicherheitsgründen eine SSL-Verschlüsselung.
              Eine verschlüsselte Verbindung erkennen Sie daran, dass die Adresszeile
              des Browsers von «http://» auf «https://» wechselt.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-border py-16">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-10 mb-10">
            <div>
              <Image src="/images/logo-black.png" alt="Kaiten by Yorokobi" width={240} height={53} className="h-10 w-auto mb-4" />
              <p className="text-sm text-muted">
                Sushi Catering von{" "}
                <a href="https://www.kaiten.ch" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground transition-colors">
                  kaiten.ch
                </a>
              </p>
            </div>
            <div className="text-sm text-muted space-y-2 sm:text-right">
              <p>info@yorokobi.ch · <a href="tel:+41412449999" className="hover:text-foreground transition-colors">041 244 99 99</a></p>
              <p>Luzern · Kriens · Sursee</p>
            </div>
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted/50">
            <p>© {new Date().getFullYear()} Yorokobi AG · <span className="text-muted/30">v2.0.0</span></p>
            <div className="flex gap-6">
              <Link href="/impressum" className="hover:text-foreground transition-colors">Impressum</Link>
              <Link href="/datenschutz" className="text-foreground">Datenschutz</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
