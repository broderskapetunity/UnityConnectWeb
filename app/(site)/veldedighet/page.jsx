import Image from "next/image";
import "@styles/aid.css";
import { getCachedSiteContent } from "@lib/cache";
import { mergeContent } from "@lib/content";
import { JsonLd, SITE_URL, ngoLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

import { failUnlessBuilding } from "@lib/isr";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  title: "United Aid – veldedighet ved NMBU",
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
    ...BASE_OPEN_GRAPH,
    title: "United Aid – Studentdrevet veldedighet ved NMBU",
    description:
      "Hvert år samler studentene i United Aid inn over 130 000 kr til effektive veldedige formål – i samarbeid med Gi Effektivt.",
    url: `${SITE_URL}/veldedighet`,
    type: "website",
  },
  twitter: {
    ...BASE_TWITTER,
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
    "United Aid er en veldedig organisasjon drevet av studentforeningene Feminin & Fornem og Broderskapet Unity ved NMBU. Hvert år samler vi inn over 130 000 kroner gjennom tiltak som julelotteri, aksjonsløp, Kultur-X-plosjonen og panteinnsamlinger.\n\nMed United Aid vil vi engasjere studenter for global rettferdighet og solidaritet. Vi vil vise at mange små bidrag utgjør en stor forskjell – og at studentmiljøet i Ås faktisk kan redde liv.\n\nGjennom året arrangerer vi en rekke innsamlingsaktiviteter der alle inntekter går uavkortet til veldedige formål. Arrangementene er åpne for alle – både studenter og folk i Ås – og er like mye sosiale samlinger som innsamlinger.",
  partnerText:
    "Siden våren 2025 har United Aid samarbeidet med den uavhengige stiftelsen Gi Effektivt, etter vedtak på generalforsamlingen i april 2025. Gi Effektivt jobber for at veldedighet skal virke best mulig, og støtter prosjekter med dokumentert høy effekt.\n\nDet betyr at hver krone vi samler inn går til tiltak som er grundig evaluert og regnes blant de mest kostnadseffektive i verden.\n\nDerfor kan vi trygt si at pengene faktisk redder og forbedrer liv.",
};

async function getVeldedighetContent() {
  try {
    const data = await getCachedSiteContent("veldedighet");
    if (data) return data;
  } catch (error) {
    failUnlessBuilding(error, "Feil ved henting av veldedighetsinnhold:");
  }
  return {};
}

function Paragraphs({ text }) {
  return text.split("\n\n").map((para, i) => <p key={i}>{para}</p>);
}

const Page = async () => {
  const saved = await getVeldedighetContent();
  const content = mergeContent(DEFAULTS, saved);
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
            alt="Logoen til Broderskapet Unity"
            width={120}
            height={120}
            className="aid-logo"
          />
          <Image
            src="/assets/images/feminin_forenem_logo.png"
            alt="Logoen til studentforeningen Feminin & Fornem"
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
        <span className="aid-eyebrow">Hvem vi er</span>
        <h2 className="aid-subtitle" style={{ marginTop: 0 }}>
          Veldedighet som monner
        </h2>
        <div className="aid-text">
          <Paragraphs text={content.mainText} />

          <h3 className="aid-subtitle">Vi samarbeider med Gi Effektivt</h3>
          <Paragraphs text={content.partnerText} />

          <p>Noen av prosjektene pengene går til:</p>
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
          alt="Logoen til United Aid"
          width={150}
          height={80}
        />
        <Image
          src="/assets/images/GiEffektivt_Logo_Svart.png"
          alt="Logoen til stiftelsen Gi Effektivt"
          width={150}
          height={80}
        />
      </div>

      <div className="aid-cta">
        <h2>Bli med og støtt arbeidet vårt</h2>
        <a
          href="https://gieffektivt.no"
          target="_blank"
          rel="noopener noreferrer"
          className="gold-btn"
        >
          Gi et bidrag
        </a>
      </div>
    </section>
  );
};

export default Page;
