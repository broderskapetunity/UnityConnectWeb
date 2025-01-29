"use client";

import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth"; // Firebase auth
import { auth } from "@utils/database"; // Firebase konfigurasjon
import Image from "next/image";
import Link from "next/link";

const Profile = ({ id }) => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsUserLoggedIn(true);
        setUser(user);
      } else {
        setIsUserLoggedIn(false);
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isUserLoggedIn) {
      const fetchData = async () => {
        try {
          const response = await fetch(`/api/profile?id=${id}`);
          if (!response.ok) {
            throw new Error("Kunne ikke hente data fra API");
          }

          const result = await response.json();
          if (result.error) {
            throw new Error(result.error);
          }

          // Håndter properties, position og earlierPositions som liste eller streng
          const processData = (value) => {
            return Array.isArray(value)
              ? value
              : value
                ? value.split(",").map((item) => item.trim())
                : [];
          };

          setData({
            ...result.member,
            properties: processData(result.member.properties),
            position: processData(result.member.position),
            earlierPositions: processData(result.member.earlierPositions),
            earlierWorkplace: processData(result.member.earlierWorkplace), // 🔥 Legg til denne linjen
          });

        } catch (err) {
          console.error("Feil ved henting av data:", err.message);
          setError(err.message);
        }
      };

      fetchData();
    }
  }, [isUserLoggedIn, id]);

  if (!isUserLoggedIn) {
    return (
      <div>
        <p className="desc text-center">Vennligst logg inn for å se profilen din.</p>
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
    admissionDate,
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
    x,
    instagram,
    facebook,
    linkedIn,
    properties,
  } = data;

  return (
    <div className="flex justify-center items-center w-full">
      <section className="w-full max-w-screen-2xl bg-gray-50 p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap -mx-4">
          {/* Venstre kolonne */}
          <div className="w-full lg:w-4/12 px-4 mb-6 lg:mb-0">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col items-center text-center">
                <div className="image-container">
                  <Image
                    src={data.profilePicture || "/assets/images/logo_black.svg"} // Bruk standardbilde hvis profilePicture mangler
                    alt="Profile Picture"
                    width={300}
                    height={300}
                  />
                </div>
                <div className="mt-4 flex items-center justify-center space-x-2 flex-col">
                  <h4 className="text-lg font-semibold text-gray-800">{firstName}</h4>
                  <h4 className="text-lg font-semibold text-gray-800">{lastName}</h4>
                </div>
                <p className="text-gray-600 text-sm">{status}</p>
                <p className="text-gray-500 text-sm">
                  {!address_hide && (<>{address}</>)}{!address_hide && (!postalCode_hide || !city_hide) ? "," : null}
                  {!postalCode_hide && (<>{postalCode}</>)} {!city_hide && (<>{city}</>)}
                </p>
                {/* Sosiale medier i en rad */}
                <div className="flex justify-center items-center space-x-4 mt-4">
                  <a href={linkedIn} target="_blank">
                    <Image
                      src={"/assets/icons/linkedIn.svg"}
                      width={40}
                      height={40}
                      className="rounded-full"
                      alt="LinkedIn"
                    />
                  </a>
                  <a href={instagram} target="_blank">
                    <Image
                      src={"/assets/icons/instagram.svg"}
                      width={40}
                      height={40}
                      className="rounded-full"
                      alt="Instagram"
                    />
                  </a>
                  <a href={facebook} target="_blank">
                    <Image
                      src={"/assets/icons/facebook.svg"}
                      width={40}
                      height={40}
                      className="rounded-full"
                      alt="Facebook"
                    />
                  </a>
                  <a href={x} target="_blank">
                    <Image
                      src={"/assets/icons/x.svg"}
                      width={40}
                      height={40}
                      className="rounded-full"
                      alt="X"
                    />
                  </a>
                </div>

                {/* Rediger bruker-knappen */}
                {user?.email === mail && (
                  <Link href="/edit-profile">
                    <button type="button" className="mt-5 w-full black_btn">
                      Rediger Bruker
                    </button>
                  </Link>
                )}


              </div>
            </div>
          </div>


          {/* Høyre kolonne */}
          <div className="w-full lg:w-8/12 px-4">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col space-y-4">
                {!mail_hide && (
                  <>
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-medium text-gray-600">Mail</span>
                      <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                        {mail}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                {!number_hide && (
                  <>
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-medium text-gray-600">Tlf.Nr.</span>
                      <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                        {number}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                <div className="flex flex-wrap justify-between items-center">
                  <span className="font-medium text-gray-600">Fødselsdato</span>
                  <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                    {birthDate}
                  </span>
                </div>
                <hr />
                {!alternativeMail_hide && (
                  <>
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-medium text-gray-600">Alternativ Mail</span>
                      <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                        {alternativeMail}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                <div className="flex flex-wrap justify-between items-center">
                  <span className="font-medium text-gray-600">Studie</span>
                  <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                    {study}
                  </span>
                </div>
                <hr />
                <div className="flex flex-wrap justify-between items-center">
                  <span className="font-medium text-gray-600">Opptak</span>
                  <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                    {admissionDate}
                  </span>
                </div>
                <hr />
                {status === "Alumni" && (
                  <>
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-medium text-gray-600">Studieslutt</span>
                      <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                        {graduation}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                <div className="flex flex-wrap justify-between items-center">
                  <span className="font-medium text-gray-600">Jobb</span>
                  <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                    {workplace}
                  </span>
                </div>
                <hr />
                {exchange && (
                  <>
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-medium text-gray-600">Utveksling</span>
                      <span className="text-gray-800 break-words text-sm w-full sm:w-auto">
                        {exchange}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                {[
                  { key: "earlierWorkplace", label: "Tidligere Arbeidserfaring" }, // 🔥 Lagt til her
                  { key: "properties", label: "Egenskaper" },
                  { key: "position", label: "Verv" },
                  { key: "earlierPositions", label: "Tidligere Verv" },
                ].map(({ key, label }, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-600">{label}</span>
                      <div className="flex-row flex-wrap flex justify-end items-center gap-3 pt-3 max-w-[70%]">
                        {data[key] &&
                          data[key].map((item, idx) => (
                            <p
                              className="text-sm text-gray-900 border border-gray-300 p-1 mb-1 rounded font-inter text-center"
                              key={idx}
                            >
                              {item.trim()}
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