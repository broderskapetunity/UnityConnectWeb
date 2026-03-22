"use client";

import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth"; // Firebase auth
import { auth } from "@utils/database"; // Firebase konfigurasjon
import Image from "next/image";
import Link from "next/link";

// Komponent for å vise et felt med label og verdi
const InfoField = ({ label, value, hide }) => {
  if (hide || !value) return null;
  return (
    <>
      <div className="flex flex-wrap justify-between items-center">
        <span className="font-medium text-gray-600">{label}</span>
        <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
          {value}
        </span>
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

  // Hold oversikt over autentiseringstilstand
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setIsUserLoggedIn(true);
        setUser(currentUser);
      } else {
        setIsUserLoggedIn(false);
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Bruk useCallback for å unngå at fetchData-funksjonen defineres på nytt
  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(`/api/profile?id=${id}`);
      if (!response.ok) {
        throw new Error("Kunne ikke hente data fra API");
      }
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      // Konvertere strenger til lister om nødvendig
      const processData = (value) => {
        return Array.isArray(value)
          ? value
          : value
          ? value.split(",").map((item) => item.trim())
          : [];
      };

      setData({
        ...result.member,
        workplace: processData(result.member.workplace),
        properties: processData(result.member.properties),
        position: processData(result.member.position),
        earlierPositions: processData(result.member.earlierPositions),
        earlierWorkplace: processData(result.member.earlierWorkplace),
      });
    } catch (err) {
      console.error("Feil ved henting av data:", err.message);
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    if (isUserLoggedIn) {
      fetchData();
    }
  }, [isUserLoggedIn, fetchData]);

  if (!isUserLoggedIn) {
    return (
      <div>
        <p className="desc text-center">
          Vennligst logg inn for å se profilen din.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <p className="desc text-center">Laster data...</p>
      </div>
    );
  }

  const {
    firstName,
    lastName,
    hometown,
    admissionDate,
    boardRole,
    status,
    address,
    address_hide,
    postalCode,
    postalCode_hide,
    city,
    city_hide,
    number,
    number_hide,
    mail,
    mail_hide,
    alternativeMail,
    alternativeMail_hide,
    birthDate,
    study,
    exchange,
    graduation,
    workplace,
    position,
    earlierPositions,
    earlierWorkplace,
    x,
    instagram,
    facebook,
    linkedIn,
    properties,
    profilePicture,
    updatedAt,
    updatedBy,
  } = data;

  return (
    <div className="flex justify-center items-center w-full">
      <section className="w-full max-w-screen-2xl bg-gray-50 p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap -mx-4">
          {/* Venstre kolonne */}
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
                  <h4 className="text-lg font-semibold text-gray-800">
                    {firstName}
                  </h4>
                  <h4 className="text-lg font-semibold text-gray-800">
                    {lastName}
                  </h4>
                </div>
                <p className="text-gray-600 text-sm">{boardRole || status}</p>
                <p className="text-gray-500 text-sm">
                  {!address_hide && address}
                  {!address_hide && (!postalCode_hide || !city_hide) ? ", " : ""}
                  {!postalCode_hide && postalCode}{" "}
                  {!city_hide && city}
                </p>
                {/* Sosiale medier */}
                <div className="flex justify-center items-center space-x-4 mt-4">
                  {linkedIn && (
                    <a
                      href={linkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                    >
                      <Image
                        src={"/assets/icons/linkedIn.svg"}
                        width={40}
                        height={40}
                        className="rounded-full"
                        alt="LinkedIn"
                      />
                    </a>
                  )}
                  {instagram && (
                    <a
                      href={instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                    >
                      <Image
                        src={"/assets/icons/instagram.svg"}
                        width={40}
                        height={40}
                        className="rounded-full"
                        alt="Instagram"
                      />
                    </a>
                  )}
                  {facebook && (
                    <a
                      href={facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                    >
                      <Image
                        src={"/assets/icons/facebook.svg"}
                        width={40}
                        height={40}
                        className="rounded-full"
                        alt="Facebook"
                      />
                    </a>
                  )}
                  {x && (
                    <a
                      href={x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X"
                    >
                      <Image
                        src={"/assets/icons/x.svg"}
                        width={40}
                        height={40}
                        className="rounded-full"
                        alt="X"
                      />
                    </a>
                  )}
                </div>
                {/* Sist oppdatert */}
                {updatedAt && (
                  <p className="text-xs text-gray-400 mt-3">
                    Sist oppdatert: {new Date(updatedAt).toLocaleDateString("nb-NO")}{" "}
                    {updatedBy === "admin" ? "(av admin)" : updatedBy === "self" ? "(av deg)" : ""}
                  </p>
                )}
                {/* Rediger bruker-knappen */}
                {user?.email === mail && (
                  <Link href="/connect/edit-profile">
                    <button type="button" className="mt-5 w-full black_btn">
                      Rediger Bruker
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Høyre kolonne */}
          <div className="w-full lg:w-7/12 px-4">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col space-y-4">
                <InfoField label="Mail" value={mail} hide={mail_hide} />
                <InfoField label="Tlf.Nr." value={number} hide={number_hide} />
                <InfoField label="Fødselsdato" value={birthDate} />
                <InfoField label="Fra" value={hometown} />
                <InfoField
                  label="Alternativ Mail"
                  value={alternativeMail}
                  hide={alternativeMail_hide}
                />
                <InfoField label="Studie" value={study} />
                <InfoField label="Opptak" value={admissionDate} />
                {status === "Alumni" && <InfoField label="Studieslutt" value={graduation} />}
                {exchange && <InfoField label="Utveksling" value={exchange} />}

                {/* Feltene med lister */}
                {[
                  { key: "workplace", label: "Jobb" },
                  { key: "earlierWorkplace", label: "Tidligere Arbeidserfaring" },
                  { key: "properties", label: "Egenskaper" },
                  { key: "position", label: "Verv" },
                  { key: "earlierPositions", label: "Tidligere Verv" },
                ].map(({ key, label }, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-600">{label}</span>
                      <div className="flex flex-wrap gap-3 pt-3 max-w-[70%]">
                        {data[key] &&
                          data[key].map((item, itemIdx) => (
                            <p
                              key={itemIdx}
                              className="text-sm text-gray-900 border border-gray-300 p-1 rounded text-center"
                            >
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
