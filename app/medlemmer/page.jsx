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

  const getMemberByRole = (role) =>
    members.find((m) => m.boardRole === role);

  const boardRoles = [
    { role: 'President', className: 'president' },
    { role: 'HR', className: 'hr' },
    { role: 'Økonomiansvarlig', className: 'okonomi' },
    { role: 'Arrangementansvarlig', className: 'arrangement' },
    { role: 'Markedsføringsansvarlig', className: 'markedsforing' },
  ];

  return (
    <section className="members-page">
      <header className="members-header">
        <h1>Styret</h1>
      </header>
      <div className="board-container">
        {boardRoles.map(({ role, className }) => {
          const m = getMemberByRole(role);
          return (
            m && (
              <div key={role} className={`member-card ${className}`}>
                <img src={m.profilePicture || '/assets/images/logo_white.png'} alt={m.firstName} />
                <div className="name">{m.firstName} {m.lastName}</div>
                <div className="role">{m.boardRole}</div>
              </div>
            )
          );
        })}
      </div>
      <header className="members-header">
        <h1>Medlemmer</h1>
      </header>
      <div className="members-container">
        {members.map((m) => (
          <div key={m.id} className="member-card">
            <img src={m.profilePicture || '/assets/images/logo_white.png'} alt={m.firstName} />
            <div className="name">{m.firstName} {m.lastName}</div>
            {m.boardRole && <div className="role">{m.boardRole}</div>}
            {m.position && m.position.length > 0 && (
              <div className="role">{Array.isArray(m.position) ? m.position[0] : m.position}</div>
            )}
            <div>{m.admissionDate}</div>
            <div>{m.study}</div>
            <div>{m.city}</div>
            {m.instagram && (
              <div>
                <a href={m.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Page;
