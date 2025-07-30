import Image from "next/image";
import "@styles/aid.css";

const Page = () => (
  <section className="aid-page">
    <header className="aid-header">
      <Image
        src="/assets/images/logo_black.svg"
        alt="Unity"
        width={120}
        height={120}
        className="aid-logo"
      />
      <h1 className="aid-title">United Aid</h1>
      <Image
        src="/assets/images/feminin_forenem_logo.png"
        alt="F&F"
        width={120}
        height={120}
        className="aid-logo"
      />
    </header>
    <article className="aid-content">
      <p>
        UnitedAid er en studentdrevet veldedighetsorganisasjon ved Norges
        miljø- og biovitenskapelige universitet (NMBU) i Ås. Organisasjonen ble
        opprettet i 2010 gjennom et samarbeid mellom Broderskapet Unity og
        Feminin & Fornem, og har siden samlet inn over en halv million kroner
        til veldedige formål.
      </p>
      <p>
        Målet med UnitedAid er å skape engasjement blant studentene for global
        rettferdighet og solidaritet. Gjennom året arrangerer vi ulike
        innsamlingstiltak som aksjonsløp, panteaksjoner, lotteri og
        Kultur-X-plosjonen, hvor alle inntekter går uavkortet til vårt valgte
        formål.
      </p>
      <p>
        <strong>Ny samarbeidspartner: Gi Effektivt</strong>
        <br />
        Fra og med våren 2025 samarbeider UnitedAid med organisasjonen
        <a href="https://gieffektivt.no" target="_blank" rel="noopener noreferrer">Gi Effektivt</a>.
        Dette ble vedtatt på generalforsamlingen i april 2025. Gi Effektivt er en
        ideell og uavhengig stiftelse som jobber for å gjøre veldedighet mer
        effektivt – og sørger for at pengene gir størst mulig positiv effekt.
        De støtter kun prosjekter som er grundig evaluert og anerkjent som noen
        av de mest kostnadseffektive i verden.
      </p>
      <p>Eksempler på tiltak som støttes gjennom Gi Effektivt inkluderer:</p>
      <ul className="aid-list">
        <li>Forebygging og behandling av malaria</li>
        <li>Utdeling av vitamin A og vaksiner</li>
        <li>Direkte pengeoverføringer til ekstremt fattige</li>
        <li>Psykisk helse og støtte til barn og unge i lavinntektsland</li>
      </ul>
      <p>
        Ved å samarbeide med Gi Effektivt sikrer vi at hver krone vi samler inn
        faktisk redder eller forbedrer liv – på den mest effektive måten.
      </p>
      <p>
        Mer informasjon finnes på vår Facebook-side: <a href="https://www.facebook.com/UnitedAid.NMBU" target="_blank" rel="noopener noreferrer">UnitedAid.NMBU</a>
      </p>
    </article>
    <div className="aid-logos">
      <Image src="/assets/images/UnitedAid_logo.avif" alt="United Aid" width={150} height={80} />
      <Image src="/assets/images/GiEffektivt_Logo_Svart.png" alt="Gi Effektivt" width={150} height={80} />
    </div>
    <div className="aid-cta">
      <h2>Bli med og støtt vårt arbeid</h2>
      <a
        href="https://gieffektivt.no"
        target="_blank"
        rel="noopener noreferrer"
        className="black_btn mt-2"
      >
        Gi ditt bidrag
      </a>
    </div>
  </section>
);

export default Page;