import "@styles/members.css";
import AlumniList from "@components/AlumniList";
import { getAlumniMembers } from "@utils/members";
import { JsonLd, SITE_URL, breadcrumbLd } from "@utils/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Alumni – Broderskapet Unity",
  description:
    "Tidligere medlemmer av Broderskapet Unity ved NMBU – et nettverk av alumni som fortsetter å støtte hverandre etter studietiden i Ås.",
  keywords: [
    "Alumni Broderskapet Unity",
    "Unity alumni NMBU",
    "tidligere medlemmer Unity",
    "alumninettverk NMBU",
    "studentforening alumni Ås",
  ],
  alternates: { canonical: "/alumni" },
  openGraph: {
    title: "Alumni – Broderskapet Unity",
    description: "Se våre tidligere medlemmer og alumni-nettverket.",
    url: `${SITE_URL}/alumni`,
    type: "website",
  },
  twitter: {
    title: "Alumni – Broderskapet Unity",
    description: "Et alumni-nettverk som fortsetter å støtte hverandre.",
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
    console.error("Feil ved henting av alumni:", error);
  }

  return (
    <section className="members-page">
      <JsonLd data={ALUMNI_LD} />
      <header className="members-header">
        <span className="eyebrow">Et nettverk for livet</span>
        <span className="divider-gold" />
        <h1>Alumni</h1>
        <p className="text-white/60 max-w-xl mx-auto leading-relaxed mt-2">
          Tidligere medlemmer som fortsetter å være en del av broderskapet –
          gjennom nettverk, mentorskap og fellesskap.
        </p>
      </header>
      <AlumniList members={members} />
    </section>
  );
};

export default Page;
