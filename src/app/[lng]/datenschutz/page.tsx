import type { Metadata } from 'next'
import Link from 'next/link'
import { socialPreview } from '@/lib/seo'

const title = 'Datenschutz bei der Webanalyse | hello esims'
const description = 'Welche Daten Google Analytics nach deiner Einwilligung verarbeitet und wie du deine Auswahl ändern kannst.'
const canonical = 'https://www.helloesims.com/de/datenschutz'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  ...socialPreview({ type: 'website', title, description, url: canonical, locale: 'de' }),
}

export default function PrivacyPage() {
  return (
    <article className="prose prose-slate mx-auto max-w-3xl px-5 py-12">
      <h1>Datenschutz bei der Webanalyse</h1>
      <h2>Deine Wahl</h2>
      <p>Du kannst alle Tarife und Ratgeber auch ohne Google Analytics nutzen. Erst wenn du „Zustimmen“ wählst,
        lädt dein Browser den Google-Tag. Deine Wahl bleibt im lokalen Speicher dieses Browsers gespeichert.
        Im Fußbereich kannst du unter „Statistik-Einstellungen“ jederzeit ablehnen oder erneut zustimmen.</p>
      <h2>Welche Daten erhält Google?</h2>
      <p>Wir verwenden Google Analytics 4, um zu erfahren, welche Seiten gelesen werden und wie Besucher durch die Website navigieren.
        Nach deiner Einwilligung erhält Google unter anderem die besuchte Webadresse, die verweisende Seite, Angaben zu Browser und Gerät
        sowie Nutzungsereignisse. Wenn du aus einem Ratgeber zum Tarifvergleich wechselst, erfassen wir,
        aus welchem Artikel du kommst und ob du den Vergleichsbutton oder einen Textlink angeklickt hast.
        Für die Verbindung erhält Google technisch auch die IP-Adresse.
        Die Cookies <code>_ga</code> und <code>_ga_8ZDT0V4BXW</code> helfen, Besuche und Sitzungen zu unterscheiden.
        Die Cookie-Laufzeit ist auf 180 Tage eingestellt.</p>
      <p>Rechtsgrundlage für diese freiwillige Analyse ist deine Einwilligung nach Art. 6 Abs. 1 Buchst. a DSGVO
        und für den Zugriff auf dein Gerät § 25 Abs. 1 TDDDG.
        Eine Verarbeitung durch Google-Unternehmen in den USA ist möglich. Wir erteilen keine Freigabe für Werbespeicherung oder personalisierte Werbung.
        Weitere Informationen findest du in der <a href="https://policies.google.com/privacy?hl=de">Datenschutzerklärung von Google</a>.</p>
      <h2>Widerruf und Kontakt</h2>
      <p>Wenn du deine Einwilligung widerrufst, stoppen wir die weitere Erfassung auf diesem Browser und löschen die von uns gesetzten
        Analytics-Cookies. Der Widerruf gilt für die Zukunft. Fragen zur Verarbeitung oder zu deinen Datenschutzrechten kannst du an
        <a href="mailto:kontakt@helloesims.com"> kontakt@helloesims.com</a> richten.</p>
      <p>Unabhängig von Google Analytics zählt hello esims in der eigenen Datenbank, wie oft Besucher einen Tariflink zum Anbieter öffnen.
        Dazu speichern wir unter anderem Tarif, Sprache, Herkunftsseite und Browserkennung. <Link href="/de/contact-us">Kontakt zu hello esims</Link></p>
    </article>
  )
}
