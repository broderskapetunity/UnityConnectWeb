"use client";

import { useState, useEffect } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { auth } from "@utils/database";
import MemberCardList from "@components/MemberCardList";

const Feed = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMembers = async (query) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/membercards?search=${query}`);
      if (!response.ok) {
        throw new Error("Kunne ikke hente medlemmer.");
      }
      const result = await response.json();
      setFilteredMembers(result.members || []);
    } catch (err) {
      console.error("Feil ved henting av medlemmer:", err.message);
      setFilteredMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const searchValue = e.target.value;
    setSearchText(searchValue);
  };

  const handleTagClick = (tag) => {
    setSearchText(tag);
    fetchMembers(tag);
  };
  const handleFormSubmit = (e) => {
    e.preventDefault();
    fetchMembers(searchText.trim());
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsUserLoggedIn(!!user);
      setUser(user || null);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    fetchMembers(""); // Initial fetch with no filter
  }, []);

  return (
    <>
      {isUserLoggedIn ? (
        <>
          <section className="feed">
            <form className="relative w-full flex items-center gap-2 justify-center" onSubmit={handleFormSubmit}>
              <input
                type="text"
                placeholder="Søk etter egenskap, studie, navn..."
                value={searchText}
                onChange={handleSearchChange}
                className="search_input peer text-gray-600"
              />
              <button type="submit" className="black_btn">Søk</button>
            </form>
            {loading ? (
              <p className="text-center mt-4">Laster data...</p>
            ) : (
              <MemberCardList
                members={filteredMembers}
                handleTagClick={handleTagClick}
              />
            )}
          </section>
        </>
      ) : (
        <p className="text-center"></p>
      )}
    </>
  );
};

export default Feed;
