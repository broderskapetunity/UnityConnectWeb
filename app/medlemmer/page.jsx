'use client';
import { useEffect, useState } from 'react';
import '@styles/members.css';

const Page = () => {
  const [members, setMembers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/medlemmer')
      .then((res) => {
        if (!res.ok) throw new Error('Kunne ikke hente medlemmer');
        return res.json();
      })
      .then((data) => setMembers(data.members || []))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  const boardRoles = [
    { role: 'President', className: 'president' },
    { role: 'HR', className: 'hr' },
    { role: 'Økonomiansvarlig', className: 'okonomi' },
    { role: 'Arrangementansvarlig', className: 'arrangement' },
    { role: 'Markedsføringsansvarlig', className: 'markedsforing' },
  ];

  const getMemberByRole = (role) =>
    members.find((m) => m.boardRole === role);

  const boardMemberIds = boardRoles
    .map(({ role }) => getMemberByRole(role))
    .filter(Boolean)
    .map((m) => m.id);

  const otherMembers = members.filter((m) => !boardMemberIds.includes(m.id));

  return (
    <section className="members-page">
      <header className="members-header">
        <h1>Styret</h1>
      </header>
      <div className="board-container">
        {boardRoles.map(({ role, className }) => {
          const m = getMemberByRole(role);
          if (!m) return null;
          const birthYear = m.birthDate?.match(/\d{4}/)?.[0] || m.birthDate;
          const socialLink = m.instagram || m.facebook;
          const socialIcon = m.instagram ? '/assets/icons/instagram.svg' : '/assets/icons/facebook.svg';
          return (
            <div key={role} className={`member-card ${className}`}>
              <img
                src={m.profilePicture || '/assets/images/logo_white.png'}
                alt={m.firstName}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {socialLink && (
                <a
                  className="social-link"
                  href={socialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={socialIcon} alt="social" />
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
      <header className="members-header">
        <h1>Medlemmer</h1>
      </header>
      <div className="members-container">
        {otherMembers.map((m) => {
          const birthYear = m.birthDate?.match(/\d{4}/)?.[0] || m.birthDate;
          const socialLink = m.instagram || m.facebook;
          const socialIcon = m.instagram ? '/assets/icons/instagram.svg' : '/assets/icons/facebook.svg';
          return (
            <div key={m.id} className="member-card">
              <img
                src={m.profilePicture || '/assets/images/logo_white.png'}
                alt={m.firstName}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {socialLink && (
                <a
                  className="social-link"
                  href={socialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={socialIcon} alt="social" width={24} height={24} loading="lazy" decoding="async" />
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
