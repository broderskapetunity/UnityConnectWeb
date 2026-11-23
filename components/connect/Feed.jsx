"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth, authFetch } from "@lib/client/useAuth";
import { useRefetchOnFocus } from "@lib/client/useRefetchOnFocus";
import MemberCardList from "@components/connect/MemberCardList";

const Feed = () => {
  const { user, loading: authLoading } = useAuth();
  const isUserLoggedIn = !!user;
  const [searchText, setSearchText] = useState("");
  const [committedSearch, setCommittedSearch] = useState("");
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sekvensnummer så et tregt svar ikke overskriver et nyere søk.
  const fetchSeqRef = useRef(0);

  const fetchMembers = useCallback(async (queryStr, { silent = false } = {}) => {
    const seq = ++fetchSeqRef.current;
    if (!silent) setLoading(true);
    try {
      const response = await authFetch(`/api/membercards?search=${encodeURIComponent(queryStr)}`);
      if (!response.ok) throw new Error("Kunne ikke hente medlemmer.");
      const result = await response.json();
      if (seq === fetchSeqRef.current) setFilteredMembers(result.members || []);
    } catch (err) {
      console.error("Kunne ikke hente medlemmer:", err.message);
      if (!silent && seq === fetchSeqRef.current) setFilteredMembers([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const handleTagClick = (tag) => {
    setSearchText(tag);
    setCommittedSearch(tag);
    fetchMembers(tag);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const value = searchText.trim();
    setCommittedSearch(value);
    fetchMembers(value);
  };

  const handleClear = () => {
    setSearchText("");
    setCommittedSearch("");
    fetchMembers("");
  };

  useEffect(() => {
    if (isUserLoggedIn) fetchMembers("");
  }, [isUserLoggedIn, fetchMembers]);

  // Hent listen på nytt når fanen får fokus igjen, så katalogen ikke viser
  // medlemmer som er slettet i mellomtiden.
  useRefetchOnFocus(() => {
    if (isUserLoggedIn) fetchMembers(committedSearch, { silent: true });
  });

  if (authLoading || !isUserLoggedIn) return null;

  return (
    <section>
      <form className="connect-toolbar" onSubmit={handleFormSubmit}>
        <div className="connect-search">
          <span className="connect-search__icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Søk på navn, ferdighet, studie eller årskull..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            aria-label="Søk etter medlemmer"
          />
          {committedSearch && (
            <button
              type="button"
              className="connect-search__clear"
              onClick={handleClear}
            >
              Nullstill
            </button>
          )}
        </div>
        <p className="connect-meta">
          {loading
            ? "Søker..."
            : `${filteredMembers.length} treff`}
          {committedSearch ? ` for «${committedSearch}»` : ""}
        </p>
      </form>

      {loading ? (
        <div className="connect-empty">
          <span
            role="status"
            aria-label="Laster innhold"
            className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin"
          />
        </div>
      ) : (
        <MemberCardList
          members={filteredMembers}
          handleTagClick={handleTagClick}
        />
      )}
    </section>
  );
};

export default Feed;
