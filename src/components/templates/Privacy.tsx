import { Container } from '@/components/layout/Container';
import Crossbar from '@/components/templates/Crossbar';
import { Link } from '@/components/ui/Link';
import { List, ListItem } from '@/components/ui/List';
import { Paragraph, Title } from '@/components/ui/typography';

export default function Privacy() {
  return (
    <section className='py-24 sm:py-36'>
      <Container>
        <Crossbar />
        <div className='px-2 sm:px-4'>
          <Title size='two' className='leading-none'>
            Datenschutzerklärung
          </Title>
          <Title size='five' className='mt-12'>
            1. Erfassung allgemeiner Daten und Informationen (Server-Logfiles)
          </Title>
          <Paragraph>
            Beim Aufruf dieser Website werden automatisch Informationen erfasst,
            die Ihr Browser an den Server übermittelt. Diese Daten werden in
            sogenannten Server-Logfiles gespeichert. Erfasst werden können:
          </Paragraph>
          <List>
            <ListItem>Browsertyp und Browserversion</ListItem>
            <ListItem>verwendetes Betriebssystem</ListItem>
            <ListItem>Referrer-URL</ListItem>
            <ListItem>Unterseiten, die aufgerufen werden</ListItem>
            <ListItem>Datum und Uhrzeit des Zugriffs</ListItem>
            <ListItem>IP-Adresse</ListItem>
            <ListItem>Internet-Service-Provider</ListItem>
          </List>
          <Paragraph>
            Diese Daten werden ausschließlich zur Gewährleistung eines
            störungsfreien Betriebs der Website, zur Verbesserung unseres
            Angebots sowie zur Gewährleistung der IT-Sicherheit ausgewertet.
            Eine Zusammenführung dieser Daten mit anderen Datenquellen erfolgt
            nicht.
          </Paragraph>
          <Paragraph>
            Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse
            an einem sicheren und funktionsfähigen Betrieb der Website)
          </Paragraph>

          <Title size='five' className='mt-12'>
            2. Hosting
          </Title>
          <Paragraph>
            Diese Website wird auf Servern der Hetzner Online GmbH,
            Industriestr. 25, 91710 Gunzenhausen, Deutschland, gehostet. Beim
            Aufruf der Website werden die oben genannten Server-Logfiles auf den
            Servern von Hetzner verarbeitet. Hetzner handelt als
            Auftragsverarbeiter und verarbeitet Daten ausschließlich nach
            unseren Weisungen. Sämtliche Daten werden ausschließlich in
            deutschen Rechenzentren verarbeitet.
          </Paragraph>
          <Paragraph>
            Weitere Informationen finden Sie in der{' '}
            <Link
              href='https://www.hetzner.com/de/legal/privacy-policy/'
              external
              variant='underline'
            >
              Datenschutzerklärung von Hetzner
            </Link>
            .
          </Paragraph>
          <Paragraph>
            Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse
            an einem sicheren und funktionsfähigen Betrieb der Website)
          </Paragraph>

          <Title size='five' className='mt-12'>
            3. Cookies und vergleichbare Technologien
          </Title>
          <Paragraph>
            Diese Website verwendet technisch notwendige Cookies sowie – nur mit
            Ihrer ausdrücklichen Einwilligung – optionale Cookies für
            Reichweitenmessung. Details zu den einzelnen Kategorien, den
            eingesetzten Diensten sowie zur Speicherdauer finden Sie in unserer{' '}
            <Link href='/cookies' variant='underline'>
              Cookie Policy
            </Link>
            .
          </Paragraph>
          <Paragraph>
            Ihre Einwilligung können Sie jederzeit über die{' '}
            <Link href='/cookies' variant='underline'>
              Cookie Policy
            </Link>{' '}
            erteilen, anpassen oder widerrufen. Bis zur Erteilung einer
            Einwilligung werden optionale Skripte vollständig blockiert.
          </Paragraph>
          <Paragraph>
            Rechtsgrundlage: Art. 6 Abs. 1 lit. a DSGVO i. V. m. § 25 Abs. 1
            TDDDG für optionale Cookies; Art. 6 Abs. 1 lit. f DSGVO i. V. m. §
            25 Abs. 2 Nr. 2 TDDDG für technisch notwendige Cookies.
          </Paragraph>

          <Title size='five' className='mt-12'>
            4. Kontaktaufnahme per E-Mail
          </Title>
          <Paragraph>
            Wenn Sie uns per E-Mail kontaktieren, werden die von Ihnen
            übermittelten personenbezogenen Daten (z. B. Name, E-Mail-Adresse,
            Inhalt der Nachricht) gespeichert, um Ihre Anfrage zu bearbeiten.
            Eine Weitergabe an Dritte erfolgt nicht.
          </Paragraph>
          <Paragraph>Rechtsgrundlage:</Paragraph>
          <List>
            <ListItem>
              Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen)
            </ListItem>
            <ListItem>
              Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
              Bearbeitung von Anfragen)
            </ListItem>
          </List>

          <Title size='five' className='mt-12'>
            5. Newsletter
          </Title>
          <Paragraph>
            Wenn Sie unseren Newsletter abonnieren, verarbeiten wir Ihre
            E-Mail-Adresse, um Ihnen Neuigkeiten aus dem Forschungsprojekt
            SENTIMENT zuzusenden. Weitere Angaben sind nicht erforderlich. Aus
            dem Teil der E-Mail-Adresse vor dem @-Zeichen wird automatisch ein
            Anzeigename gebildet.
          </Paragraph>
          <Paragraph>
            Wir verwenden das Double-Opt-in-Verfahren: Nach der Anmeldung
            erhalten Sie eine E-Mail mit einem Bestätigungslink. Erst nach Ihrer
            Bestätigung erhalten Sie den Newsletter. Zum Nachweis Ihrer
            Einwilligung speichern wir den Zeitpunkt der Anmeldung und der
            Bestätigung.
          </Paragraph>
          <Paragraph>
            Der Newsletter wird mit der Open-Source-Software listmonk versendet,
            die wir selbst auf den unter Ziffer 2 genannten Servern der Hetzner
            Online GmbH in Deutschland betreiben. Für die Zustellung der E-Mails
            setzen wir einen E-Mail-Versanddienstleister als Auftragsverarbeiter
            ein. Öffnungen und Klicks werten wir nicht für einzelne
            Empfängerinnen und Empfänger aus.
          </Paragraph>
          <Paragraph>
            Zum Schutz vor automatisierten Anmeldungen verwenden wir ALTCHA. Ihr
            Browser löst dabei eine Rechenaufgabe, deren Ergebnis unser Server
            prüft. Es werden keine Cookies gesetzt und keine Daten an Dritte
            übermittelt. Um Missbrauch zu begrenzen, halten wir Ihre IP-Adresse
            und Ihre E-Mail-Adresse für höchstens 15 Minuten im Arbeitsspeicher
            des Servers vor und zählen damit die Anmeldeversuche.
          </Paragraph>
          <Paragraph>
            Sie können Ihre Einwilligung jederzeit widerrufen, zum Beispiel über
            den Abmeldelink in jeder Newsletter-E-Mail oder per E-Mail an die im{' '}
            <Link href='/legal-notice' variant='underline'>
              Impressum
            </Link>{' '}
            genannte Adresse. Die Rechtmäßigkeit der bis zum Widerruf erfolgten
            Verarbeitung bleibt davon unberührt. Ihre E-Mail-Adresse speichern
            wir, bis Sie den Newsletter abbestellen. Danach löschen wir sie,
            soweit wir sie nicht in einer Sperrliste aufbewahren müssen, um eine
            erneute Zusendung auszuschließen.
          </Paragraph>
          <Paragraph>Rechtsgrundlage:</Paragraph>
          <List>
            <ListItem>
              Art. 6 Abs. 1 lit. a DSGVO (Einwilligung) für den Versand des
              Newsletters
            </ListItem>
            <ListItem>
              Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am Nachweis der
              Einwilligung und am Schutz vor missbräuchlichen Anmeldungen) für
              die Protokollierung und den Bot-Schutz
            </ListItem>
          </List>

          <Title size='five' className='mt-12'>
            6. Weitergabe von Daten
          </Title>
          <Paragraph>
            Eine Übermittlung Ihrer personenbezogenen Daten an Dritte findet
            nicht statt, es sei denn:
          </Paragraph>
          <List>
            <ListItem>Sie haben ausdrücklich eingewilligt</ListItem>
            <ListItem>die Weitergabe ist gesetzlich vorgeschrieben</ListItem>
            <ListItem>
              sie ist zur Durchsetzung rechtlicher Ansprüche erforderlich
            </ListItem>
          </List>

          <Title size='five' className='mt-12'>
            7. Dauer der Speicherung
          </Title>
          <Paragraph>
            Personenbezogene Daten werden nur so lange gespeichert, wie dies für
            die jeweiligen Verarbeitungszwecke erforderlich ist oder gesetzliche
            Aufbewahrungsfristen bestehen. Nach Wegfall des Zwecks oder Ablauf
            der Fristen werden die Daten routinemäßig gelöscht.
          </Paragraph>

          <Title size='five' className='mt-12'>
            8. Rechte der betroffenen Person
          </Title>
          <Paragraph>Sie haben jederzeit folgende Rechte:</Paragraph>
          <List>
            <ListItem>Recht auf Auskunft (Art. 15 DSGVO)</ListItem>
            <ListItem>Recht auf Berichtigung (Art. 16 DSGVO)</ListItem>
            <ListItem>Recht auf Löschung (Art. 17 DSGVO)</ListItem>
            <ListItem>
              Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)
            </ListItem>
            <ListItem>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</ListItem>
            <ListItem>Recht auf Widerspruch (Art. 21 DSGVO)</ListItem>
            <ListItem>
              Recht auf Widerruf erteilter Einwilligungen (Art. 7 Abs. 3 DSGVO)
            </ListItem>
          </List>
          <Paragraph>
            Zur Ausübung Ihrer Rechte wenden Sie sich bitte an die oben
            genannten Kontaktadressen.
          </Paragraph>

          <Title size='five' className='mt-12'>
            9. Beschwerderecht bei der Aufsichtsbehörde
          </Title>
          <Paragraph>
            Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde
            über die Verarbeitung Ihrer personenbezogenen Daten zu beschweren.
          </Paragraph>

          <Title size='five' className='mt-12'>
            10. Automatisierte Entscheidungsfindung / Profiling
          </Title>
          <Paragraph>
            Eine automatisierte Entscheidungsfindung oder ein Profiling findet
            auf dieser Website nicht statt.
          </Paragraph>

          <Title size='five' className='mt-12'>
            11. Änderung dieser Datenschutzerklärung
          </Title>
          <Paragraph>
            Wir behalten uns vor, diese Datenschutzerklärung anzupassen, um sie
            an rechtliche Anforderungen oder Änderungen unseres Angebots
            anzupassen. Es gilt jeweils die aktuelle, auf dieser Website
            veröffentlichte Fassung.
          </Paragraph>
        </div>
      </Container>
    </section>
  );
}
