import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Medienmitteilung: Weihnachtssingen mit Marc Pircher",
  description:
    "Schlagerstar Marc Pircher singt am Mittwoch, 16. Dezember 2026, 18:00 Uhr, mit den Besucherinnen und Besuchern des Lozärner Wiehnachtsmärts auf dem Franziskanerplatz Weihnachtslieder.",
};

export default function Medien() {
  return (
    <div className="min-h-screen bg-wine text-foreground">
      <nav className="bg-burgundy">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/images/logo-weihnachtsmaert.png" alt="Lozärner Wiehnachtsmärt" className="h-10 w-auto" />
          </Link>
          <Link href="/" className="text-sm text-white/70 hover:text-white transition-colors">
            Zurück zur Startseite
          </Link>
        </div>
      </nav>

      <main className="max-w-[700px] mx-auto px-5 sm:px-10 py-20">
        <p className="text-sm text-burgundy font-semibold mb-3">Medienmitteilung · 14.12.2026</p>
        <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-6 leading-tight">
          Schlagerstar Marc Pircher singt mit den Besucherinnen und Besuchern Weihnachtslieder
        </h1>
        <p className="text-base text-foreground/70 font-semibold mb-10">
          Mittwoch, 16. Dezember 2026, 18:00 Uhr, beim Lozärner Wiehnachtsmärt auf dem Franziskanerplatz
        </p>

        <figure className="mb-10">
          <img
            src="/images/kuenstler-marc-pircher.jpg"
            alt="Schlagerstar Marc Pircher"
            className="w-full h-auto rounded-xl"
          />
          <figcaption className="text-xs text-foreground/40 mt-2">Foto: Marc Pircher</figcaption>
        </figure>

        <div className="space-y-8 text-base text-foreground/60 leading-relaxed">
          <p className="text-foreground/80">
            Schlagerstar Marc Pircher singt zusammen mit den Besucherinnen und Besuchern des Lozärner
            Wiehnachtsmärts auf dem Franziskanerplatz Weihnachtslieder. Der letztjährige Anlass war ein
            grosser Erfolg.
          </p>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Ein reichhaltiges Rahmenprogramm</h2>
            <p>
              Im Rahmen des reichhaltigen Kulturprogramms des Lozärner Wiehnachtsmärts auf dem
              Franziskanerplatz (03. – 21. Dezember 2026) singt der bekannte Schlagerstar Marc Pircher am
              Mittwoch, 16. Dezember 2026, 18 Uhr, zusammen mit den Besucherinnen und Besuchern besinnliche
              Lieder im Hinblick auf das kommende Weihnachtsfest. Die Organisatoren des Wiehnachtsmärts
              (IG Luzerner Herbstmesse und Märkte) wollen damit eine alte Tradition weiterführen: ein
              offenes Weihnachtssingen für die Öffentlichkeit.
            </p>
            <p className="mt-3">
              Wir laden die Öffentlichkeit zum offenen Weihnachtssingen ein – von traditionell bis modern.
              Alle, die Freude am Singen haben – ob gross oder klein, jung oder alt – sind herzlich
              willkommen und stimmen sich mit uns in die besinnliche Zeit des Jahres ein. Liederhefte
              werden den Anwesenden abgegeben.
            </p>
          </section>

          <section>
            <p>
              Sämtliche Programmpunkte des vielfältigen Kulturprogramms sind im{" "}
              <Link href="/#programm" className="text-burgundy underline decoration-burgundy/30 hover:decoration-burgundy/60">
                Programm
              </Link>{" "}
              auf dieser Webseite aufgeführt.
            </p>
            <p className="mt-3">
              Der Lozärner Wiehnachtsmärt ist täglich (bis 21.12.26) von 11.00 bis 20.00 Uhr geöffnet. Das
              Personal der Verpflegungsstände versorgt die Besucherinnen und Besucher bis 21.00 Uhr
              (Schlusstag bis 19:00 Uhr).
            </p>
          </section>

          <section className="pt-4 border-t border-foreground/10">
            <h2 className="text-lg font-semibold text-foreground mb-3">Kontakt für Medien</h2>
            <p>
              Rico De Bona, Präsident IG LHMM, Natel:{" "}
              <a href="tel:+41794039608" className="text-burgundy underline decoration-burgundy/30 hover:decoration-burgundy/60">079 403 96 08</a>
            </p>
            <p className="mt-2">
              Pius Suter, OK-Präsident Lozärner Wiehnachtsmärt auf dem Franziskanerplatz:{" "}
              <a href="tel:+41793415604" className="text-burgundy underline decoration-burgundy/30 hover:decoration-burgundy/60">079 341 56 04</a>
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-foreground/10 py-10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-foreground/40">
          <p>&copy; {new Date().getFullYear()} IG Luzerner Herbstmesse und Märkte</p>
          <div className="flex gap-6">
            <Link href="/impressum" className="hover:text-foreground/60 transition-colors">Impressum</Link>
            <Link href="/datenschutz" className="hover:text-foreground/60 transition-colors">Datenschutz</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
