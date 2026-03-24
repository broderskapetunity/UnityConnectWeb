import "@styles/members.css";
import { getActiveMembers } from "@utils/members";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Medlemmer og styret",
  description:
    "Møt styret og medlemmene i Broderskapet Unity – studentforeningen ved NMBU med fokus på samhold, akademia og veldedighet.",
  openGraph: {
    title: "Styret og medlemmene i Broderskapet Unity",
    description: "Se hvem som utgjør Broderskapet Unity ved NMBU.",
  },
};

const Page = async () => {
  let members = [];
  try {
    members = await getActiveMembers();
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error);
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

  return (
    <section className="members-page">
      <header className="members-header">
        <h1>Styret og medlemmer</h1>
      </header>
      <div className="board-container" role="list" aria-label="Styremedlemmer i Broderskapet Unity">
        {boardRoles.map(({ role, className }) => {
          const m = getMemberByRole(role);
          if (!m) return null;
          const birthYear = m.birthDate?.match(/\d{4}/)?.[0] || m.birthDate;
          const socialLink = m.instagram || m.facebook;
          const socialLabel = m.instagram ? "Instagram" : "Facebook";
          const socialIcon = m.instagram ? "/assets/icons/instagram.svg" : "/assets/icons/facebook.svg";
          return (
            <div key={role} className={`member-card ${className}`} role="listitem">
              <img
                src={m.profilePicture || "/assets/images/logo_white.png"}
                alt={`Profilbilde av ${m.firstName} ${m.lastName}, ${role} i Broderskapet Unity`}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {socialLink && (
                <a className="social-link" href={socialLink} target="_blank" rel="noopener noreferrer" aria-label={`${m.firstName} på ${socialLabel}`}>
                  <img src={socialIcon} alt="" aria-hidden="true" />
                </a>
              )}
              {m.boardRole && <div className="role">{m.boardRole}</div>}
              {birthYear && <div className="info">Årskull: {birthYear}</div>}
              {m.study && <div className="info">Studerer: {m.study}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
            </div>
          );
        })}
      </div>

      <h2 className="members-header" style={{ marginTop: 0 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontWeight: 400, fontSize: "4rem" }}>Medlemmer</span>
      </h2>
      <div className="members-container" role="list" aria-label="Medlemmer i Broderskapet Unity">
        {otherMembers.map((m) => {
          const birthYear = m.birthDate?.match(/\d{4}/)?.[0] || m.birthDate;
          const socialLink = m.instagram || m.facebook;
          const socialLabel = m.instagram ? "Instagram" : "Facebook";
          const socialIcon = m.instagram ? "/assets/icons/instagram.svg" : "/assets/icons/facebook.svg";
          return (
            <div key={m.id} className="member-card" role="listitem">
              <img
                src={m.profilePicture || "/assets/images/logo_white.png"}
                alt={`Profilbilde av ${m.firstName} ${m.lastName}`}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {socialLink && (
                <a className="social-link" href={socialLink} target="_blank" rel="noopener noreferrer" aria-label={`${m.firstName} på ${socialLabel}`}>
                  <img src={socialIcon} alt="" width={24} height={24} loading="lazy" decoding="async" aria-hidden="true" />
                </a>
              )}
              {m.boardRole && <div className="role">{m.boardRole}</div>}
              {birthYear && <div className="info">Årskull: {birthYear}</div>}
              {m.study && <div className="info">Studerer: {m.study}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Page;
