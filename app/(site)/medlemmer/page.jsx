import "@styles/members.css";
import { getActiveMembers } from "@lib/members";
import { JsonLd, SITE_URL, personLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

import { failUnlessBuilding } from "@lib/isr";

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
        <span className="eyebrow">Ansiktene bak Unity</span>
        <span className="divider-gold" />
        <h1>Styret</h1>
        <p className="text-white/60 max-w-xl mx-auto leading-relaxed mt-2">
          De som driver foreningen dette semesteret.
        </p>
      </header>

      <div className="board-container" role="list" aria-label="Styremedlemmer i Broderskapet Unity">
        {boardRoles.map(({ role, className }) => {
          const m = getMemberByRole(role);
          if (!m) return null;
          const birthYear = m.birthYear;
          const socialLink = m.instagram || m.facebook;
          const socialLabel = m.instagram ? "Instagram" : "Facebook";
          const socialIcon = m.instagram ? "/assets/icons/instagram-white.svg" : "/assets/icons/facebook-white.svg";
          return (
            <div key={role} className={`member-card ${className}`} role="listitem">
              <img
                src={m.photoUrl || "/assets/images/logo_white.png"}
                alt={m.photoUrl ? `Profilbilde av ${m.firstName} ${m.lastName}, ${role} i Broderskapet Unity` : ""}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {m.boardRole && <div className="role">{m.boardRole}</div>}
              {birthYear && <div className="info">Født: {birthYear}</div>}
              {m.study && <div className="info">Studerer: {m.study}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
              {socialLink && (
                <a className="social-link" href={socialLink} target="_blank" rel="noopener noreferrer" aria-label={`${m.firstName} på ${socialLabel}`}>
                  <img src={socialIcon} alt="" aria-hidden="true" />
                </a>
              )}
            </div>
          );
        })}
      </div>

      <header className="members-header members-section-title">
        <span className="eyebrow">Resten av gjengen</span>
        <span className="divider-gold" />
        <h2>Medlemmer</h2>
      </header>

      <div className="members-container" role="list" aria-label="Medlemmer i Broderskapet Unity">
        {otherMembers.map((m) => {
          const birthYear = m.birthYear;
          const socialLink = m.instagram || m.facebook;
          const socialLabel = m.instagram ? "Instagram" : "Facebook";
          const socialIcon = m.instagram ? "/assets/icons/instagram-white.svg" : "/assets/icons/facebook-white.svg";
          return (
            <div key={m.id} className="member-card" role="listitem">
              <img
                src={m.photoUrl || "/assets/images/logo_white.png"}
                alt={m.photoUrl ? `Profilbilde av ${m.firstName} ${m.lastName}` : ""}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {m.boardRole && <div className="role">{m.boardRole}</div>}
              {birthYear && <div className="info">Født: {birthYear}</div>}
              {m.study && <div className="info">Studerer: {m.study}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
              {socialLink && (
                <a className="social-link" href={socialLink} target="_blank" rel="noopener noreferrer" aria-label={`${m.firstName} på ${socialLabel}`}>
                  <img src={socialIcon} alt="" width={24} height={24} loading="lazy" decoding="async" aria-hidden="true" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Page;
