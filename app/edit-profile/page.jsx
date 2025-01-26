"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@utils/database";
import Image from "next/image";

const EditProfilePage = () => {
  const [userId, setUserId] = useState(null); // Brukerens Firestore-ID
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null); // Midlertidig bilde
  const router = useRouter();
  const [loadingSave, setLoadingSave] = useState(false); // Tilstand for å spore lagring

  // Profilinformasjon
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    birthDate: "",
    admissionDate: "",
    status: "",
    address: "",
    address_hide: false,
    postalCode: "",
    postalCode_hide: false,
    city: "",
    city_hide: false,
    number: "",
    number_hide: false,
    mail: "",
    mail_hide: false,
    alternativeMail: "",
    alternativeMail_hide: false,
    accountNumber: "",
    study: "",
    exchange: "",
    graduation: "",
    workplace: "",
    earlierworkplace: "",
    position: "",
    earlierPositions: "",
    samfunnet: "",
    x: "",
    instagram: "",
    facebook: "",
    linkedIn: "",
    properties: "",
  });

  // Hent brukerens Firestore-ID basert på e-posten
  useEffect(() => {
    const fetchUserIdByEmail = async () => {
      try {
        const user = auth.currentUser;

        if (!user) {
          setErrorMessage("Ingen bruker er pålogget. Du blir sendt til innloggingssiden.");
          router.push("/sign-in");
          return;
        }

        const membersCollection = collection(db, "members");
        const q = query(membersCollection, where("mail", "==", user.email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setErrorMessage("Ingen bruker funnet med denne e-posten i Firestore.");
          return;
        }

        const userDoc = querySnapshot.docs[0];
        setUserId(userDoc.id);

        const userData = userDoc.data();

        // Sjekk og konverter felter til lister hvis de er strenger
        const fieldsToCheck = ["earlierPositions", "position", "properties"];
        const updatedData = { ...userData };
        fieldsToCheck.forEach((field) => {
          updatedData[field] = Array.isArray(userData[field])
            ? userData[field]
            : userData[field]
              ? userData[field].split(",").map((item) => item.trim())
              : [];
        });

        setProfileData({ ...profileData, ...updatedData });
      } catch (error) {
        setErrorMessage("Feil ved henting av brukerdata: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserIdByEmail();
  }, [router]);


  const handleAddToList = (key, e) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      e.preventDefault();
      const newValue = e.target.value.trim();
      const updatedList = [...(profileData[key] || []), newValue];
      setProfileData({ ...profileData, [key]: updatedList });
      e.target.value = ""; // Tøm inputfeltet
    }
  };

  const handleRemoveFromList = (key, index) => {
    const updatedList = profileData[key].filter((_, i) => i !== index);
    setProfileData({ ...profileData, [key]: updatedList });
  };



  const handleImageSelection = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result); // Base64-streng settes som midlertidig bilde
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setLoadingSave(true);

    try {
      const profileResponse = await fetch("/api/edit-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileData,
          earlierPositions: profileData.earlierPositions.join(","),
          position: profileData.position.join(","),
          properties: profileData.properties.join(","),
          userId,
          profilePicture: selectedImage,
        }),
      });

      if (!profileResponse.ok) {
        throw new Error("Oppdatering av profil feilet.");
      }

      router.push("/profile");
    } catch (error) {
      console.error("Feil ved lagring av data:", error.message);
      alert(`Feil: ${error.message}`);
    } finally {
      setLoadingSave(false);
    }
  };





  if (loading) return <p>Henter data...</p>;
  if (errorMessage) return <p style={{ color: "red" }}>{errorMessage}</p>;

  return (
    <div className="flex justify-center items-center w-full">
      <section className="w-full max-w-screen-2xl bg-gray-50 p-6 rounded-lg shadow-lg">
        <form onSubmit={handleSave}>
          <div>
            <div className="flex flex-wrap -mx-4">
              {/* Venstre kolonne */}
              <div className="w-full lg:w-4/12 px-4 mb-6 lg:mb-0">
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="image-container">
                      <Image
                        src={
                          selectedImage ||
                          profileData.profilePicture ||
                          "/assets/images/logo_black.svg"
                        }
                        alt="Profile Picture"
                        width={300}
                        height={300}
                      />


                    </div>
                    <label className="mt-4 black_btn cursor-pointer">
                      Velg Bilde
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageSelection}
                      />
                    </label>
                  </div>

                  <div className="bg-white shadow rounded-lg mt-6">
                    <ul className="divide-y divide-gray-200">
                      <li className="flex justify-between items-center py-4 px-4">
                        <Image
                          src={"/assets/icons/linkedIn.svg"}
                          width={30}
                          height={30}
                          className="rounded-full"
                          alt="LinkedIn"
                        />
                        <input
                          type="text"
                          value={profileData.linkedIn}
                          onChange={(e) =>
                            setProfileData({ ...profileData, linkedIn: e.target.value })
                          }
                          className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                          placeholder="LinkedIn"
                        />
                      </li>
                      <li className="flex justify-between items-center py-4 px-4">
                        <Image
                          src={"/assets/icons/instagram.svg"}
                          width={30}
                          height={30}
                          className="rounded-full"
                          alt="Instagram"
                        />
                        <input
                          type="text"
                          value={profileData.instagram}
                          onChange={(e) =>
                            setProfileData({ ...profileData, instagram: e.target.value })
                          }
                          className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                          placeholder="Instagram"
                        />
                      </li>
                      <li className="flex justify-between items-center py-4 px-4">
                        <Image
                          src={"/assets/icons/facebook.svg"}
                          width={30}
                          height={30}
                          className="rounded-full"
                          alt="Facebook"
                        />
                        <input
                          type="text"
                          value={profileData.facebook}
                          onChange={(e) =>
                            setProfileData({ ...profileData, facebook: e.target.value })
                          }
                          className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                          placeholder="Facebook"
                        />
                      </li>
                      <li className="flex justify-between items-center py-4 px-4">
                        <Image
                          src={"/assets/icons/x.svg"}
                          width={30}
                          height={30}
                          className="rounded-full"
                          alt="X"
                        />
                        <input
                          type="text"
                          value={profileData.x}
                          onChange={(e) =>
                            setProfileData({ ...profileData, x: e.target.value })
                          }
                          className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                          placeholder="X"
                        />
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Høyre kolonne */}
              <div className="w-full lg:w-8/12 px-4">
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex flex-col space-y-4">
                    {[
                      { label: "Adresse", value: profileData.address, setter: (val) => setProfileData({ ...profileData, address: val }), hideKey: "address_hide" },
                      { label: "Postnummer", value: profileData.postalCode, setter: (val) => setProfileData({ ...profileData, postalCode: val }), hideKey: "postalCode_hide" },
                      { label: "Poststed", value: profileData.city, setter: (val) => setProfileData({ ...profileData, city: val }), hideKey: "city_hide" },
                      { label: "Tlf.Nr.", value: profileData.number, setter: (val) => setProfileData({ ...profileData, number: val }), hideKey: "number_hide" },
                      { label: "Mail", value: profileData.mail, setter: (val) => setProfileData({ ...profileData, mail: val }), hideKey: "mail_hide" },
                      { label: "Alternativ Mail", value: profileData.alternativeMail, setter: (val) => setProfileData({ ...profileData, alternativeMail: val }), hideKey: "alternativeMail_hide" },
                    ].map((field, index) => (
                      <div key={index}>
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-900">{field.label}</span>
                          <div className="flex items-center space-x-2 w-3/4">
                            <input
                              type="text"
                              value={field.value}
                              onChange={(e) => field.setter(e.target.value)}
                              className="text-gray-600 border border-gray-300 rounded p-2 flex-grow"
                              disabled={profileData[field.hideKey]} // Deaktiver feltet hvis det er skjult
                            />
                            <button
                              type="button"
                              className={`p-2 rounded ${profileData[field.hideKey] ? "bg-gray-300" : "bg-gray-900 text-white"}`}
                              onClick={() =>
                                setProfileData({
                                  ...profileData,
                                  [field.hideKey]: !profileData[field.hideKey],
                                })
                              }
                            >
                              {profileData[field.hideKey] ? "Vis" : "Skjul"}
                            </button>
                          </div>
                        </div>
                        <hr />
                      </div>
                    ))}
                    {[
                      { label: "Fornavn", value: profileData.firstName, setter: (val) => setProfileData({ ...profileData, firstName: val }) },
                      { label: "Etternavn", value: profileData.lastName, setter: (val) => setProfileData({ ...profileData, lastName: val }) },
                      { label: "Fødselsdato", value: profileData.birthDate, setter: (val) => setProfileData({ ...profileData, birthDate: val }) },
                      { label: "Studie", value: profileData.study, setter: (val) => setProfileData({ ...profileData, study: val }) },
                      { label: "Studieslutt", value: profileData.graduation, setter: (val) => setProfileData({ ...profileData, graduation: val }) },
                      { label: "Jobb", value: profileData.workplace, setter: (val) => setProfileData({ ...profileData, workplace: val }) },
                    ].map((field, index) => (
                      <div key={index}>
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-900">{field.label}</span>
                          <input
                            type="text"
                            value={field.value}
                            onChange={(e) => field.setter(e.target.value)}
                            className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                          />
                        </div>
                        <hr />
                      </div>
                    ))}

                    {[
                      { label: "Egenskaper", key: "properties", value: profileData.properties },
                      { label: "Verv", key: "position", value: profileData.position },
                      { label: "Tidligere Verv", key: "earlierPositions", value: profileData.earlierPositions },
                    ].map((field, index) => (
                      <div className="w-full px-4" key={index}>
                        <div className="bg-white shadow rounded-lg p-6">
                          <div className="flex justify-between items-center">
                            <h3 className="font-medium text-gray-900">{field.label}</h3>
                            <button
                              type="button"
                              className="text-gray-700 hover:text-gray-900"
                              onClick={() =>
                                setProfileData({
                                  ...profileData,
                                  [`show${field.key}`]: !profileData[`show${field.key}`],
                                })
                              }
                            >
                              {profileData[`show${field.key}`] ? "Lukk" : "Åpne"}
                            </button>
                          </div>
                          <div
                            className={`overflow-hidden transition-all duration-300 ease-in-out ${profileData[`show${field.key}`] ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
                              }`}
                          >
                            <div className="mt-4">
                              <input
                                type="text"
                                placeholder={`Skriv inn ${field.label.toLowerCase()} og trykk Enter`}
                                onKeyDown={(e) => handleAddToList(field.key, e)}
                                className="w-full rounded p-2 text-gray-800 placeholder-gray-600"
                              />
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {Array.isArray(field.value) &&
                                field.value.map((item, itemIndex) => (
                                  <div
                                    key={itemIndex}
                                    className="flex items-center border border-gray-300 p-2 rounded bg-gray-100"
                                  >
                                    <span className="text-gray-700 mr-2">{item}</span>
                                    <button
                                      type="button"
                                      className="text-red-500 hover:text-red-700"
                                      onClick={() => handleRemoveFromList(field.key, itemIndex)}
                                    >
                                      &times;
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}




                  </div>
                </div>
              </div>
            </div>
            <button
              type="submit"
              className={`mt-6 w-full black_btn ${loadingSave ? "opacity-50 cursor-not-allowed" : ""}`}
              disabled={loadingSave} // Deaktiver knappen når lagring pågår
            >
              {loadingSave ? "Laster..." : "Lagre"}
            </button>

          </div>
        </form>
      </section>
    </div>
  );
};

export default EditProfilePage;
