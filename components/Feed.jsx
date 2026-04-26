"use client";

import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@utils/database";
import MemberCardList from "@components/MemberCardList";

const Feed = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [committedSearch, setCommittedSearch] = useState("");
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMembers = useCallback(async (queryStr) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/membercards?search=${encodeURIComponent(queryStr)}`);
      if (!response.ok) throw new Error("Kunne ikke hente medlemmer.");
      const result = await response.json();
      setFilteredMembers(result.members || []);
    } catch (err) {
      console.error("Failed to fetch members:", err.message);
      setFilteredMembers([]);
    } finally {
      setLoading(false);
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
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsUserLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isUserLoggedIn) fetchMembers("");
  }, [isUserLoggedIn, fetchMembers]);

  if (!isUserLoggedIn) return null;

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
            aria-label="Søk i medlemmer"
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
            : `${filteredMembers.length} ${filteredMembers.length === 1 ? "treff" : "treff"}`}
          {committedSearch ? ` for «${committedSearch}»` : ""}
        </p>
      </form>

      {loading ? (
        <div className="connect-empty">
          <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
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
