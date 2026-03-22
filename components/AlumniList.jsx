"use client";
import { useState } from 'react';

const AlumniList = ({ members = [] }) => {
  const [visibleCount, setVisibleCount] = useState(16);
  const displayedMembers = members.slice(0, visibleCount);

  return (
    <>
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
              {m.admissionDate && <div className="info">Medlem siden: {m.admissionDate}</div>}
              {birthYear && <div className="info">Årskull: {birthYear}</div>}
              {m.study && <div className="info">Studerte: {m.study}</div>}
              {m.graduation && <div className="info">Uteksaminert: {m.graduation}</div>}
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
    </>
  );
};

export default AlumniList;

