"use client";

import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@utils/database";
import Image from "next/image";
import Link from "next/link";

const InfoField = ({ label, value, hide }) => {
  if (hide || !value) return null;
  return (
    <>
      <div className="flex flex-wrap justify-between items-center">
        <span className="font-medium text-gray-600">{label}</span>
        <span className="text-gray-800 break-words text-sm w-full sm:w-auto">{value}</span>
      </div>
      <hr />
    </>
  );
};

const Profile = ({ id }) => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setIsUserLoggedIn(!!currentUser);
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(`/api/profile?id=${id}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kunne ikke hente data fra API");
      if (result.error) throw new Error(result.error);

      const processData = (value) =>
        Array.isArray(value) ? value : value ? value.split(",").map((item) => item.trim()) : [];

      setData({
        ...result.member,
        workplace: processData(result.member.workplace),
        properties: processData(result.member.properties),
        position: processData(result.member.position),
        earlierPositions: processData(result.member.earlierPositions),
        earlierWorkplace: processData(result.member.earlierWorkplace),
      });
    } catch (err) {
      console.error("Failed to fetch profile:", err.message);
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    if (isUserLoggedIn) fetchData();
  }, [isUserLoggedIn, fetchData]);

  if (!isUserLoggedIn) {
    return <p className="desc text-center">Vennligst logg inn for å se profilen.</p>;
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p className="desc text-center">Laster data...</p>;

  const {
    firstName, lastName, hometown, admissionDate, boardRole, status,
    address, address_hide, postalCode, postalCode_hide, city, city_hide,
    number, number_hide, mail, mail_hide, alternativeMail, alternativeMail_hide,
    birthDate, study, exchange, graduation, workplace, position,
    earlierPositions, earlierWorkplace, x, instagram, facebook, linkedIn,
    properties, profilePicture, updatedAt, updatedBy,
  } = data;

  const socialLinks = [
    { url: linkedIn, icon: "/assets/icons/linkedIn.svg", label: "LinkedIn" },
    { url: instagram, icon: "/assets/icons/instagram.svg", label: "Instagram" },
    { url: facebook, icon: "/assets/icons/facebook.svg", label: "Facebook" },
    { url: x, icon: "/assets/icons/x.svg", label: "X" },
  ];

  const listFields = [
    { key: "workplace", label: "Jobb" },
    { key: "earlierWorkplace", label: "Tidligere Arbeidserfaring" },
    { key: "properties", label: "Egenskaper" },
    { key: "position", label: "Verv" },
    { key: "earlierPositions", label: "Tidligere Verv" },
  ];

  return (
    <div className="flex justify-center items-center w-full">
      <section className="w-full max-w-screen-2xl bg-gray-50 p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap -mx-4">
          <div className="w-full lg:w-5/12 px-4 mb-6 lg:mb-0">
            <div className="bg-white shadow rounded-lg p-6 profile-card-left">
              <div className="flex flex-col items-center text-center">
                <div className="image-container">
                  <Image
                    src={profilePicture || "/assets/images/logo_black.svg"}
                    alt="Profile Picture"
                    width={300}
                    height={300}
                    priority
                  />
                </div>
                <div className="mt-4 flex flex-col items-center justify-center space-y-1">
                  <h4 className="text-lg font-semibold text-gray-800">{firstName}</h4>
                  <h4 className="text-lg font-semibold text-gray-800">{lastName}</h4>
                </div>
                <p className="text-gray-600 text-sm">{boardRole || status}</p>
                <p className="text-gray-500 text-sm">
                  {!address_hide && address}
                  {!address_hide && (!postalCode_hide || !city_hide) ? ", " : ""}
                  {!postalCode_hide && postalCode} {!city_hide && city}
                </p>
                <div className="flex justify-center items-center space-x-4 mt-4">
                  {socialLinks.map(({ url, icon, label }) =>
                    url ? (
                      <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
                        <Image src={icon} width={40} height={40} className="rounded-full" alt={label} />
                      </a>
                    ) : null
                  )}
                </div>
                {updatedAt && (
                  <p className="text-xs text-gray-400 mt-3">
                    Sist oppdatert: {new Date(updatedAt).toLocaleDateString("nb-NO")}{" "}
                    {updatedBy === "admin" ? "(av admin)" : updatedBy === "self" ? "(av deg)" : ""}
                  </p>
                )}
                {user?.email === mail && (
                  <Link href="/connect/edit-profile">
                    <button type="button" className="mt-5 w-full black_btn">Rediger Bruker</button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="w-full lg:w-7/12 px-4">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col space-y-4">
                <InfoField label="Mail" value={mail} hide={mail_hide} />
                <InfoField label="Tlf.Nr." value={number} hide={number_hide} />
                <InfoField label="Fødselsdato" value={birthDate} />
                <InfoField label="Fra" value={hometown} />
                <InfoField label="Alternativ Mail" value={alternativeMail} hide={alternativeMail_hide} />
                <InfoField label="Studie" value={study} />
                <InfoField label="Opptak" value={admissionDate} />
                {status === "Alumni" && <InfoField label="Studieslutt" value={graduation} />}
                {exchange && <InfoField label="Utveksling" value={exchange} />}
                {listFields.map(({ key, label }) => (
                  <div key={key}>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-600">{label}</span>
                      <div className="flex flex-wrap gap-3 pt-3 max-w-[70%]">
                        {data[key]?.map((item, i) => (
                          <p key={i} className="text-sm text-gray-900 border border-gray-300 p-1 rounded text-center">
                            {item}
                          </p>
                        ))}
                      </div>
                    </div>
                    <hr className="mt-5" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
