'use client';
import { useEffect, useState } from 'react';
import '@styles/members.css';

const Page = () => {
  const [members, setMembers] = useState([]);
  const [visibleCount, setVisibleCount] = useState(16);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/alumni')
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

  const displayedMembers = members.slice(0, visibleCount);

  return (
    <section className="members-page">
      <header className="members-header">
        <h1>Alumni</h1>
      </header>
      <div className="members-container">
        {displayedMembers.map((m) => {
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
              {m.study && <div className="info">Studerte: {m.study}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
            </div>
          );
        })}
      </div>
      {visibleCount < members.length && (
        <div className="members-actions">
          <button
            className="load-more"
            onClick={() => setVisibleCount((c) => c + 16)}
            aria-label="Last mer alumni"
          >
            Last mer
          </button>
        </div>
      )}
    </section>
  );
};

export default Page;
