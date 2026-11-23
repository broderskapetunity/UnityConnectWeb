import "@styles/members.css";
import MemberTile from "@components/site/MemberTile";
import { getActiveMembers } from "@lib/server/members";
import { JsonLd, SITE_URL, personLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

import { failUnlessBuilding } from "@lib/server/isr";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  title: "Medlemmer og styret",
  description:
    "Møt styret og medlemmene i Broderskapet Unity – studentforeningen ved NMBU bygget på samhold, akademia og veldedighet.",
  keywords: [
    "Broderskapet Unity styret",
    "medlemmer Unity NMBU",
    "styremedlemmer studentforening NMBU",
    "Unity president NMBU",
  ],
  alternates: { canonical: "/medlemmer" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: "Styret og medlemmene i Broderskapet Unity",
    description: "Bli kjent med styret og medlemmene i Broderskapet Unity ved NMBU.",
    url: `${SITE_URL}/medlemmer`,
    type: "website",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Styret og medlemmene i Broderskapet Unity",
    description: "Bli kjent med styret og medlemmene i Broderskapet Unity ved NMBU.",
  },
};

const Page = async () => {
  let members = [];
  try {
    members = await getActiveMembers();
  } catch (error) {
    failUnlessBuilding(error, "Feil ved henting av medlemmer:");
  }

  const boardRoles = [
    { role: "President", className: "president" },
    { role: "HR", className: "hr" },
    { role: "Økonomiansvarlig", className: "okonomi" },
    { role: "Arrangementansvarlig", className: "arrangement" },
    { role: "Markedsføringsansvarlig", className: "markedsforing" },
  ];

  const getMemberByRole = (role) => members.find((m) => m.boardRole === role);

  const boardMemberIds = boardRoles
    .map(({ role }) => getMemberByRole(role))
    .filter(Boolean)
    .map((m) => m.id);

  const otherMembers = members.filter((m) => !boardMemberIds.includes(m.id));

  const boardLd = boardRoles
    .map(({ role }) => getMemberByRole(role))
    .filter(Boolean)
    .map((m) =>
      personLd({
        name: `${m.firstName} ${m.lastName}`,
        jobTitle: `${m.boardRole} – Broderskapet Unity`,
        image: m.photoUrl ? `${SITE_URL}${m.photoUrl}` : undefined,
        sameAs: [m.linkedIn, m.instagram, m.facebook, m.x].filter(Boolean),
      })
    );

  const ld = [
    breadcrumbLd([
      { name: "Forsiden", url: SITE_URL },
      { name: "Medlemmer", url: `${SITE_URL}/medlemmer` },
    ]),
    ...boardLd,
  ];

  return (
    <section className="members-page">
      <JsonLd data={ld} />
      <header className="members-header">
        <h1>Styret</h1>
        <p className="text-white/70 max-w-xl mx-auto leading-relaxed mt-2">
          De som driver foreningen dette semesteret.
        </p>
      </header>

      <div className="board-container" role="list" aria-label="Styremedlemmer i Broderskapet Unity">
        {boardRoles.map(({ role, className }) => {
          const m = getMemberByRole(role);
          return m ? <MemberTile key={role} member={m} className={className} /> : null;
        })}
      </div>

      <header className="members-header members-section-title">
        <h2>Medlemmer</h2>
      </header>

      <div className="members-container" role="list" aria-label="Medlemmer i Broderskapet Unity">
        {otherMembers.map((m) => (
          <MemberTile key={m.id} member={m} />
        ))}
      </div>
    </section>
  );
};

export default Page;
