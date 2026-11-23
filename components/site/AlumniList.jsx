"use client";
import { useState } from "react";
import MemberTile from "@components/site/MemberTile";

const AlumniList = ({ members = [] }) => {
  const [visibleCount, setVisibleCount] = useState(16);
  const displayedMembers = members.slice(0, visibleCount);

  return (
    <>
      <div className="members-container" role="list" aria-label="Alumni i Broderskapet Unity">
        {displayedMembers.map((m) => (
          <MemberTile key={m.id} member={m} alumni />
        ))}
      </div>
      {visibleCount < members.length && (
        <div className="members-actions">
          <button
            type="button"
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
