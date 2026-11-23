import Image from "next/image";

/**
 * Medlemskort på /medlemmer og /alumni. `member` er et offentlig utsnitt
 * (lib/memberView.js → toPublicMember), så kortet kan aldri vise private felt.
 */
const MemberTile = ({ member: m, className = "", alumni = false }) => {
  const name = `${m.firstName} ${m.lastName}`;
  const social = m.instagram
    ? { url: m.instagram, label: "Instagram", icon: "/assets/icons/instagram-white.svg" }
    : m.facebook
    ? { url: m.facebook, label: "Facebook", icon: "/assets/icons/facebook-white.svg" }
    : null;

  return (
    <div className={`member-card ${className}`.trim()} role="listitem">
      <Image
        src={m.photoUrl || "/assets/images/logo_white.png"}
        alt={m.photoUrl ? `Profilbilde av ${name}` : ""}
        width={150}
        height={150}
        // Bildene er allerede skalert til 400 px og caches av /api/members/[id]/photo.
        unoptimized
      />
      <div className="name">{name}</div>
      {m.boardRole && <div className="role">{m.boardRole}</div>}
      {alumni && m.admissionDate && <div className="info">Opptak: {m.admissionDate}</div>}
      {m.birthYear && <div className="info">Født: {m.birthYear}</div>}
      {m.study && <div className="info">{alumni ? "Studerte" : "Studerer"}: {m.study}</div>}
      {alumni && m.graduation && <div className="info">Uteksaminert: {m.graduation}</div>}
      {m.hometown && <div className="info">Fra: {m.hometown}</div>}
      {social && (
        <a
          className="social-link"
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${m.firstName} på ${social.label}`}
        >
          <Image src={social.icon} alt="" aria-hidden="true" width={24} height={24} />
        </a>
      )}
    </div>
  );
};

export default MemberTile;
