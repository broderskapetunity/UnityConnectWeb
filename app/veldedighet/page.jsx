import Image from "next/image";
import "@styles/aid.css";
import { getCachedSiteContent } from "@utils/cache";
import { JsonLd, SITE_URL, ngoLd, breadcrumbLd } from "@utils/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "United Aid – Veldedighet ved NMBU",
  description:
    "United Aid er veldedighetsorganisasjonen til Broderskapet Unity og Feminin & Fornem ved NMBU. Hvert år samler vi inn over 130 000 kr til effektive veldedige formål gjennom Gi Effektivt.",
  keywords: [
    "United Aid",
    "United Aid NMBU",
    "veldedighet NMBU",
    "studentveldedighet Ås",
    "Gi Effektivt",
    "Feminin og Fornem",
    "Broderskapet Unity",
    "innsamling NMBU",
  ],
  alternates: { canonical: "/veldedighet" },
  openGraph: {
    title: "United Aid – Studentdrevet veldedighet ved NMBU",
    description:
      "Hvert år samler United Aid inn over 130 000 kr til veldedige formål gjennom studentengasjement i Ås. I samarbeid med Gi Effektivt.",
    url: `${SITE_URL}/veldedighet`,
    type: "website",
  },
  twitter: {
    title: "United Aid – Studentdrevet veldedighet ved NMBU",
    description: "Over 130 000 kr årlig til effektive veldedige formål.",
  },
};

const VELDEDIGHET_LD = [
  ngoLd({
    name: "United Aid",
    description:
      "United Aid er en veldedig organisasjon drevet av studentforeningene Broderskapet Unity og Feminin & Fornem ved NMBU. Samler inn over 130 000 kr årlig til effektive veldedige formål via Gi Effektivt.",
    url: `${SITE_URL}/veldedighet`,
    logo: `${SITE_URL}/assets/images/UnitedAid_logo.avif`,
    sameAs: [
      "https://www.facebook.com/UnitedAid.NMBU",
      "https://www.instagram.com/unitedaid_nmbu/",
    ],
  }),
  breadcrumbLd([
    { name: "Forsiden", url: SITE_URL },
    { name: "Veldedighet", url: `${SITE_URL}/veldedighet` },
  ]),
];

const DEFAULTS = {
  mainText:
    "UnitedAid er en veldedig organisasjon drevet av studentforeningene Feminin & Fornem og Broderskapet Unity ved NMBU. Hvert år samler vi inn over 130 000 kroner gjennom engasjerende tiltak som julelotteri, aksjonsløp, Kultur-X-plosjonen og panteinnsamlinger.\n\nMålet med UnitedAid er å skape engasjement blant studenter for global rettferdighet og solidaritet. Vi ønsker å vise at små bidrag fra mange kan utgjøre en stor forskjell – og at studentmiljøet i Ås har kraften til å redde liv.\n\nGjennom året arrangerer vi en rekke innsamlingsaktiviteter der alle inntekter går uavkortet til veldedige formål. Arrangementene er åpne for både studenter og lokalsamfunn, og kombinerer sosialt fellesskap med meningsfull innsats.",
  partnerText:
    "Fra og med våren 2025 samarbeider UnitedAid med den uavhengige stiftelsen Gi Effektivt, etter vedtak på generalforsamlingen i april 2025. Gi Effektivt jobber for å gjøre veldedighet mer treffsikker og virkningsfull – ved å identifisere og støtte prosjekter med dokumentert høy effekt.\n\nDette innebærer at hver krone som samles inn via UnitedAid går til tiltak som er grundig evaluert, transparente og anerkjent som blant de mest kostnadseffektive i verden.\n\nVed å samarbeide med Gi Effektivt kan vi med trygghet si at pengene faktisk redder og forbedrer liv – på best mulig måte.",
};

async function getVeldedighetContent() {
  try {
    const data = await getCachedSiteContent("veldedighet");
    if (data) return data;
  } catch (error) {
    console.error("Feil ved henting av veldedighetsinnhold:", error);
  }
  return {};
}

function Paragraphs({ text }) {
  return text.split("\n\n").map((para, i) => <p key={i}>{para}</p>);
}

const Page = async () => {
  const saved = await getVeldedighetContent();
  const content = { ...DEFAULTS, ...saved };
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  return (
    <section className="aid-page" style={bgStyle}>
      <JsonLd data={VELDEDIGHET_LD} />
      <header className="aid-header">
        <h1 className="aid-title">United Aid</h1>
        <div className="aid-header-logos">
          <Image
            src="/assets/images/logo_white.png"
            alt="Broderskapet Unity logo"
            width={120}
            height={120}
            className="aid-logo"
          />
          <Image
            src="/assets/images/feminin_forenem_logo.png"
            alt="Feminin og Fornem studentforening logo"
            width={120}
            height={120}
            className="aid-logo aid-logo-ff"
          />
        </div>
      </header>

      <div className="aid-eyebrow-wrap">
        <span className="eyebrow">Studentdrevet veldedighet · NMBU</span>
        <span className="divider-gold" />
      </div>

      <article className="aid-content">
        <span className="aid-eyebrow">Hvem er vi</span>
        <h2 className="aid-subtitle" style={{ marginTop: 0 }}>
          Studentdrevet veldedighet med stor gjennomslagskraft
        </h2>
        <div className="aid-text">
          <Paragraphs text={content.mainText} />

          <h3 className="aid-subtitle">Samarbeidspartner: Gi Effektivt</h3>
          <Paragraphs text={content.partnerText} />

          <p>Eksempler på prosjekter som støttes gjennom Gi Effektivt:</p>
          <ul className="aid-list">
            <li>Forebygging og behandling av malaria</li>
            <li>Utdeling av vitamin A og vaksiner</li>
            <li>Direkte pengeoverføringer til ekstremt fattige</li>
            <li>Psykisk helse og støtte til barn og unge i lavinntektsland</li>
          </ul>
          <p>
            Følg oss gjerne på{" "}
            <a
              href="https://www.facebook.com/UnitedAid.NMBU"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook ↗
            </a>{" "}
            og{" "}
            <a
              href="https://www.instagram.com/unitedaid_nmbu/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram ↗
            </a>{" "}
            for å se hva vi jobber med.
          </p>
        </div>
      </article>

      <div className="aid-logos">
        <Image
          src="/assets/images/UnitedAid_logo.avif"
          alt="United Aid veldedighetsorganisasjon logo"
          width={150}
          height={80}
        />
        <Image
          src="/assets/images/GiEffektivt_Logo_Svart.png"
          alt="Gi Effektivt stiftelsen logo"
          width={150}
          height={80}
        />
      </div>

      <div className="aid-cta">
        <h2>Bli med og støtt vårt arbeid</h2>
        <a
          href="https://gieffektivt.no"
          target="_blank"
          rel="noopener noreferrer"
          className="gold-btn"
        >
          Gi ditt bidrag
        </a>
      </div>
    </section>
  );
};

export default Page;
