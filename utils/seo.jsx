// Sentrale SEO-konstanter og JSON-LD-byggere for Broderskapet Unity.
//
// JSON-LD struktur baseres på schema.org og gjør at Google og andre
// søkemotorer bedre forstår hvem foreningen er, hva de gjør, og hvilke
// sider som hører sammen.

export const SITE_URL = "https://broderskapetunity.no";
export const SITE_NAME = "Broderskapet Unity";
export const FOUNDED_YEAR = 2005;

export const SOCIAL_LINKS = ["https://www.instagram.com/broderskapetunity/"];

// Spres inn i hver sides openGraph/twitter – Next slår ikke disse sammen med
// layouten, så uten dette mister undersidene nettstedsnavn og korttype.
export const BASE_OPEN_GRAPH = {
  type: "website",
  locale: "nb_NO",
  siteName: "Broderskapet Unity",
  images: [
    {
      url: "/opengraph-image.jpg",
      width: 1200,
      height: 630,
      alt: "Broderskapet Unity – Samhold, Akademia, Veldedighet",
    },
  ],
};

export const BASE_TWITTER = {
  card: "summary_large_image",
};

export const ORG_DESCRIPTION =
  "Broderskapet Unity er en studentforening ved Norges miljø- og biovitenskapelige universitet (NMBU) i Ås, stiftet i 2005. Foreningen er bygget på tre grunnpilarer: samhold, akademia og veldedighet.";

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "Unity",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/assets/images/logo_white.png`,
    width: 530,
    height: 530,
  },
  image: `${SITE_URL}/assets/images/logo_white.png`,
  description: ORG_DESCRIPTION,
  foundingDate: String(FOUNDED_YEAR),
  email: "styret@broderskapetunity.no",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Ås",
    addressRegion: "Akershus",
    postalCode: "1430",
    addressCountry: "NO",
  },
  areaServed: {
    "@type": "Place",
    name: "Norges miljø- og biovitenskapelige universitet (NMBU), Ås",
  },
  memberOf: {
    "@type": "EducationalOrganization",
    name: "Norges miljø- og biovitenskapelige universitet",
    sameAs: "https://www.nmbu.no",
  },
  sameAs: SOCIAL_LINKS,
  knowsAbout: [
    "Studentforening",
    "Samhold",
    "Akademia",
    "Veldedighet",
    "United Aid",
    "NMBU",
  ],
};

const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  inLanguage: "nb-NO",
  description: ORG_DESCRIPTION,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export const ROOT_JSON_LD = [ORGANIZATION_LD, WEBSITE_LD];

export function eventLd({ name, description, startDate, location, url }) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    description,
    startDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: location?.name || "Ås, Norge",
      address: location?.address
        ? {
            "@type": "PostalAddress",
            streetAddress: location.address,
            addressLocality: "Ås",
            postalCode: "1430",
            addressCountry: "NO",
          }
        : undefined,
    },
    organizer: { "@id": `${SITE_URL}/#organization` },
    isAccessibleForFree: true,
    url,
  };
}

export function ngoLd({ name, description, url, logo, sameAs }) {
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    name,
    description,
    url,
    logo,
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
    sameAs,
  };
}

export function personLd({
  name,
  jobTitle,
  image,
  sameAs,
  worksFor = { "@id": `${SITE_URL}/#organization` },
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle,
    image,
    worksFor,
    sameAs,
  };
}

export function aboutPageLd({ url, name, description }) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url,
    name,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  };
}

export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * React-komponent for å skrive ut JSON-LD trygt.
 * Bruker dangerouslySetInnerHTML for å skrive en <script type="application/ld+json">.
 */
export function JsonLd({ data }) {
  const arr = Array.isArray(data) ? data : [data];
  return arr.map((d, i) => (
    <script
      key={i}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }}
    />
  ));
}
