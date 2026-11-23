import "@styles/members.css";
import AlumniList from "@components/site/AlumniList";
import { getAlumniMembers } from "@lib/members";
import { JsonLd, SITE_URL, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

import { failUnlessBuilding } from "@lib/isr";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  title: "Alumni",
  description:
    "Tidligere medlemmer av Broderskapet Unity ved NMBU – et nettverk som holder kontakten og stiller opp for hverandre etter studietiden i Ås.",
  keywords: [
    "Alumni Broderskapet Unity",
    "Unity alumni NMBU",
    "tidligere medlemmer Unity",
    "alumninettverk NMBU",
    "studentforening alumni Ås",
  ],
  alternates: { canonical: "/alumni" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: "Alumni – Broderskapet Unity",
    description: "Bli kjent med tidligere medlemmer og alumninettverket vårt.",
    url: `${SITE_URL}/alumni`,
    type: "website",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Alumni – Broderskapet Unity",
    description: "Tidligere Unity-medlemmer som fortsatt stiller opp for hverandre.",
  },
};

const ALUMNI_LD = breadcrumbLd([
  { name: "Forsiden", url: SITE_URL },
  { name: "Alumni", url: `${SITE_URL}/alumni` },
]);

const Page = async () => {
  let members = [];
  try {
    members = await getAlumniMembers();
  } catch (error) {
    failUnlessBuilding(error, "Feil ved henting av alumni:");
  }

  return (
    <section className="members-page">
      <JsonLd data={ALUMNI_LD} />
      <header className="members-header">
        <span className="eyebrow">Et nettverk for livet</span>
        <span className="divider-gold" />
        <h1>Alumni</h1>
        <p className="text-white/60 max-w-xl mx-auto leading-relaxed mt-2">
          Tidligere medlemmer som fortsatt er en del av broderskapet – som
          mentorer, døråpnere og gode venner.
        </p>
      </header>
      <AlumniList members={members} />
    </section>
  );
};

export default Page;
