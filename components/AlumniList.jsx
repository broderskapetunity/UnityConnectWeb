"use client";
import { useState } from "react";

const AlumniList = ({ members = [] }) => {
  const [visibleCount, setVisibleCount] = useState(16);
  const displayedMembers = members.slice(0, visibleCount);

  return (
    <>
      <div className="members-container" role="list" aria-label="Alumni i Broderskapet Unity">
        {displayedMembers.map((m) => {
          const birthYear = m.birthDate?.match(/\d{4}/)?.[0] || m.birthDate;
          const socialLink = m.instagram || m.facebook;
          const socialLabel = m.instagram ? "Instagram" : "Facebook";
          const socialIcon = m.instagram ? "/assets/icons/instagram-white.svg" : "/assets/icons/facebook-white.svg";
          return (
            <div key={m.id} className="member-card" role="listitem">
              <img
                src={m.profilePicture || "/assets/images/logo_white.png"}
                alt={m.profilePicture ? `Profilbilde av ${m.firstName} ${m.lastName}` : ""}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
              />
              <div className="name">{m.firstName} {m.lastName}</div>
              {m.boardRole && <div className="role">{m.boardRole}</div>}
              {m.admissionDate && <div className="info">Opptak: {m.admissionDate}</div>}
              {birthYear && <div className="info">Født: {birthYear}</div>}
              {m.study && <div className="info">Studerte: {m.study}</div>}
              {m.graduation && <div className="info">Uteksaminert: {m.graduation}</div>}
              {m.hometown && <div className="info">Fra: {m.hometown}</div>}
              {socialLink && (
                <a
                  className="social-link"
                  href={socialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${m.firstName} på ${socialLabel}`}
                >
                  <img src={socialIcon} alt="" aria-hidden="true" width={24} height={24} loading="lazy" decoding="async" />
                </a>
              )}
            </div>
          );
        })}
      </div>
      {visibleCount < members.length && (
        <div className="members-actions">
          <button
            className="load-more"
            onClick={() => setVisibleCount((c) => c + 16)}
            aria-label="Vis flere alumni"
          >
            Vis flere
          </button>
        </div>
      )}
    </>
  );
};

export default AlumniList;
