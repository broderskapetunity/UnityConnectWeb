"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { auth } from "@utils/database";
import { collection, query, where, getDocs, getDoc, doc } from "firebase/firestore";
import { db } from "@utils/database";
import Image from "next/image";

export const dynamic = "force-dynamic";

const EditProfilePage = () => {
  const [userId, setUserId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramId = searchParams.get("id");
  const [isCurrentUserAdmin, setIsCurrentUserAdmin] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ type: "", text: "" });
  const [deletingMember, setDeletingMember] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [newMail, setNewMail] = useState("");
  const [originalMail, setOriginalMail] = useState("");

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    hometown: "",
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
    workplace: [],
    earlierWorkplace: [],
    position: [],
    earlierPositions: [],
    samfunnet: "",
    x: "",
    instagram: "",
    facebook: "",
    linkedIn: "",
    properties: [],
    boardRole: "",
    isAdmin: false,
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setErrorMessage("Ingen bruker er pålogget. Du blir sendt til innloggingssiden.");
          router.push("/connect/sign-in");
          return;
        }

        const membersCollection = collection(db, "members");

        let adminStatus = user.email === "vetle0202@hotmail.no";
        try {
          const adminQ = query(membersCollection, where("mail", "==", user.email));
          const adminSnap = await getDocs(adminQ);
          if (!adminSnap.empty) {
            adminStatus = adminSnap.docs[0].data().isAdmin === true || adminStatus;
          }
        } catch (err) {
          console.error("Feil ved henting av adminstatus:", err);
        }
        setIsCurrentUserAdmin(adminStatus);

        let editingId = userId;
        let userData = null;

        if (paramId && adminStatus) {
          editingId = paramId;
          const docSnap = await getDoc(doc(db, "members", paramId));
          if (!docSnap.exists()) {
            setErrorMessage("Ingen bruker funnet.");
            return;
          }
          userData = docSnap.data();
        } else {
          const q = query(membersCollection, where("mail", "==", user.email));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.empty) {
            setErrorMessage("Ingen bruker funnet med denne e-posten i Firestore.");
            return;
          }
          const userDoc = querySnapshot.docs[0];
          editingId = userDoc.id;
          userData = userDoc.data();
        }

        setUserId(editingId);

        const fieldsToCheck = [
          "workplace",
          "earlierWorkplace",
          "earlierPositions",
          "position",
          "properties",
        ];
        const updatedData = { ...userData };
        updatedData.hometown = userData.hometown || "";
        fieldsToCheck.forEach((field) => {
          updatedData[field] = Array.isArray(userData[field])
            ? userData[field]
            : userData[field]
            ? userData[field].split(",").map((item) => item.trim())
            : [];
        });
        updatedData.isAdmin = userData.isAdmin || false;
        updatedData.boardRole = userData.boardRole || "";

        setProfileData((prev) => ({ ...prev, ...updatedData }));
        const emailVal = ((userData.mail || userData.email) || "").trim();
        setMemberEmail(emailVal);
        setOriginalMail(emailVal);
        setNewMail(emailVal);
      } catch (error) {
        setErrorMessage("Feil ved henting av brukerdata: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [router, paramId, userId]);

  useEffect(() => {
    if (profileData.mail && profileData.mail.trim() !== "") {
      setMemberEmail(profileData.mail.trim());
    }
  }, [profileData.mail]);

  const handleAddToList = useCallback((key, e) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      e.preventDefault();
      const newValue = e.target.value.trim();
      setProfileData((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), newValue],
      }));
      e.target.value = "";
    }
  }, []);

  const handleRemoveFromList = useCallback((key, index) => {
    setProfileData((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  }, []);

  const toggleHideField = useCallback((field) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  }, []);

  const handleImageSelection = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoadingSave(true);
    setSaveMessage({ type: "", text: "" });

    if (
      isCurrentUserAdmin &&
      profileData.admissionDate &&
      !/^[0-9]{4}[HV]$/.test(profileData.admissionDate.trim())
    ) {
      setSaveMessage({ type: "error", text: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" });
      setLoadingSave(false);
      return;
    }

    // Sjekk om e-post er endret
    const emailChanged =
      isCurrentUserAdmin &&
      paramId &&
      newMail.trim().toLowerCase() !== originalMail.toLowerCase();

    try {
      const profileResponse = await fetch("/api/edit-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileData,
          workplace: profileData.workplace.join(","),
          earlierPositions: profileData.earlierPositions.join(","),
          position: profileData.position.join(","),
          properties: profileData.properties.join(","),
          boardRole: profileData.boardRole,
          userId,
          profilePicture: selectedImage,
          editedBySelf: !paramId,
          ...(emailChanged ? { newMail: newMail.trim() } : {}),
        }),
      });
      if (!profileResponse.ok) {
        let errorMsg = "Oppdatering av profil feilet.";
        try {
          const data = await profileResponse.json();
          errorMsg = data.error || errorMsg;
        } catch {
          // ignore
        }
        throw new Error(errorMsg);
      }

      setSaveMessage({ type: "success", text: "Profilen er lagret!" });

      // Oppdater original mail om den ble endret
      if (emailChanged) {
        setOriginalMail(newMail.trim().toLowerCase());
        setMemberEmail(newMail.trim().toLowerCase());
        setProfileData((prev) => ({ ...prev, mail: newMail.trim().toLowerCase() }));
      }

      // Naviger etter kort delay så brukeren ser meldingen
      setTimeout(() => {
        if (paramId && isCurrentUserAdmin) {
          router.push("/connect/admin");
        } else {
          router.push("/connect/profile");
        }
      }, 800);
    } catch (error) {
      console.error("Feil ved lagring av data:", error.message);
      setSaveMessage({ type: "error", text: error.message });
    } finally {
      setLoadingSave(false);
    }
  };

  const handleDeleteMember = useCallback(async () => {
    if (!isCurrentUserAdmin || !userId || !paramId) return;

    const confirmed = window.confirm(
      "Er du sikker på at du vil slette dette medlemmet? Handlingen kan ikke angres."
    );
    if (!confirmed) return;

    setDeletingMember(true);
    setDeleteError("");
    try {
      const response = await fetch("/api/admin/delete-member", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: userId,
          email: memberEmail,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Kunne ikke slette medlemmet.");
      }

      router.push("/connect/admin");
      router.refresh();
    } catch (err) {
      console.error("Feil ved sletting av medlem:", err);
      setDeleteError(err.message);
    } finally {
      setDeletingMember(false);
    }
  }, [isCurrentUserAdmin, memberEmail, paramId, router, userId]);

  if (loading) return <p>Henter data...</p>;

  if (errorMessage) return <p style={{ color: "red" }}>{errorMessage}</p>;

  return (
    <Suspense fallback={<p>Laster...</p>}>
    <div className="flex justify-center items-center w-full mb-20">
      <section className="w-full max-w-screen-2xl bg-gray-50 p-6 rounded-lg shadow-lg">
        {/* Tilbakemelding */}
        {saveMessage.text && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              saveMessage.type === "error"
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-green-50 text-green-700 border border-green-200"
            }`}
          >
            {saveMessage.text}
          </div>
        )}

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
                    <label htmlFor="profileImage" className="mt-4 black_btn cursor-pointer">
                      Velg Bilde
                      <input
                        id="profileImage"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageSelection}
                      />
                    </label>
                  </div>
                  <div className="bg-white shadow rounded-lg mt-6">
                    <ul className="divide-y divide-gray-200">
                      {[
                        { icon: "/assets/icons/linkedIn.svg", value: profileData.linkedIn, placeholder: "URL til LinkedIn", field: "linkedIn" },
                        { icon: "/assets/icons/instagram.svg", value: profileData.instagram, placeholder: "URL til Instagram", field: "instagram" },
                        { icon: "/assets/icons/facebook.svg", value: profileData.facebook, placeholder: "URL til Facebook", field: "facebook" },
                        { icon: "/assets/icons/x.svg", value: profileData.x, placeholder: "URL til X", field: "x" },
                      ].map((social, index) => (
                        <li key={index} className="flex justify-between items-center py-4 px-4">
                          <Image
                            src={social.icon}
                            width={30}
                            height={30}
                            className="rounded-full"
                            alt={social.field}
                          />
                          <input
                            type="text"
                            value={social.value}
                            onChange={(e) =>
                              setProfileData((prev) => ({
                                ...prev,
                                [social.field]: e.target.value,
                              }))
                            }
                            className="text-gray-600 border border-gray-300 rounded p-2 w-3/4"
                            placeholder={social.placeholder}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {/* Høyre kolonne */}
              <div className="w-full lg:w-8/12 px-4">
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex flex-col space-y-6">

                    {/* E-post (admin kan endre) */}
                    {isCurrentUserAdmin && paramId ? (
                      <div className="flex flex-col">
                        <label className="font-medium text-gray-900">E-post (innlogging)</label>
                        <input
                          type="email"
                          value={newMail}
                          onChange={(e) => setNewMail(e.target.value)}
                          className="custom-input"
                        />
                        {newMail.trim().toLowerCase() !== originalMail.toLowerCase() && (
                          <p className="text-xs text-amber-600 mt-1">
                            E-posten vil bli oppdatert i innlogging, whitelist og medlemsprofil.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <label className="font-medium text-gray-900">E-post</label>
                        <p className="custom-input bg-gray-50 text-gray-500">{profileData.mail}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Kontakt en admin for å endre e-post.
                        </p>
                      </div>
                    )}

                    {[
                      { label: "Adresse", value: profileData.address, setter: (val) => setProfileData((prev) => ({ ...prev, address: val })), hideKey: "address_hide" },
                      { label: "Postnummer", value: profileData.postalCode, setter: (val) => setProfileData((prev) => ({ ...prev, postalCode: val })), hideKey: "postalCode_hide" },
                      { label: "Poststed", value: profileData.city, setter: (val) => setProfileData((prev) => ({ ...prev, city: val })), hideKey: "city_hide" },
                      { label: "Tlf.Nr.", value: profileData.number, setter: (val) => setProfileData((prev) => ({ ...prev, number: val })), hideKey: "number_hide" },
                      { label: "Alternativ Mail", value: profileData.alternativeMail, setter: (val) => setProfileData((prev) => ({ ...prev, alternativeMail: val })), hideKey: "alternativeMail_hide" },
                    ].map((field, index) => (
                      <div key={index} className="flex flex-wrap items-center gap-4">
                        <label className="font-medium text-gray-900 w-full sm:w-auto">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-2 flex-wrap w-full">
                          <input
                            type="text"
                            value={field.value}
                            onChange={(e) => field.setter(e.target.value)}
                            className="custom-input-inline"
                            disabled={profileData[field.hideKey]}
                          />
                          <button
                            type="button"
                            className={`p-2 rounded ${profileData[field.hideKey] ? "bg-gray-300" : "bg-gray-900 text-white"}`}
                            onClick={() => toggleHideField(field.hideKey)}
                          >
                            {profileData[field.hideKey] ? "Vis" : "Skjul"}
                          </button>
                        </div>
                      </div>
                    ))}
                      {[
                        { label: "Fornavn", value: profileData.firstName, setter: (val) => setProfileData((prev) => ({ ...prev, firstName: val })) },
                        { label: "Etternavn", value: profileData.lastName, setter: (val) => setProfileData((prev) => ({ ...prev, lastName: val })) },
                        { label: "Fra", value: profileData.hometown, setter: (val) => setProfileData((prev) => ({ ...prev, hometown: val })) },
                        { label: "Fødselsdato", value: profileData.birthDate, setter: (val) => setProfileData((prev) => ({ ...prev, birthDate: val })) },
                        { label: "Studie", value: profileData.study, setter: (val) => setProfileData((prev) => ({ ...prev, study: val })) },
                        { label: "Utveksling", value: profileData.exchange, setter: (val) => setProfileData((prev) => ({ ...prev, exchange: val })) },
                        { label: "Studieslutt", value: profileData.graduation, setter: (val) => setProfileData((prev) => ({ ...prev, graduation: val })) },
                      ].map((field, index) => (
                      <div key={index} className="flex flex-col">
                        <label className="font-medium text-gray-900">{field.label}</label>
                        <input
                          type="text"
                          value={field.value}
                          onChange={(e) => field.setter(e.target.value)}
                          className="custom-input"
                        />
                      </div>
                    ))}
                    {isCurrentUserAdmin && (
                      <>
                        <div className="flex flex-col">
                          <label className="font-medium text-gray-900">Status</label>
                          <select
                            value={profileData.status || "Medlem"}
                            onChange={(e) =>
                              setProfileData((prev) => ({ ...prev, status: e.target.value }))
                            }
                            className="custom-input"
                          >
                            <option value="Medlem">Medlem</option>
                            <option value="Alumni">Alumni</option>
                            <option value="Ekskludert">Ekskludert</option>
                          </select>
                        </div>
                        <div className="flex flex-col">
                          <label className="font-medium text-gray-900">Styrerolle</label>
                          <select
                            value={profileData.boardRole}
                            onChange={(e) =>
                              setProfileData((prev) => ({ ...prev, boardRole: e.target.value }))
                            }
                            className="custom-input"
                          >
                            <option value="">Ingen</option>
                            <option value="President">President</option>
                            <option value="HR">HR</option>
                            <option value="Økonomiansvarlig">Økonomiansvarlig</option>
                            <option value="Arrangementansvarlig">Arrangementansvarlig</option>
                            <option value="Markedsføringsansvarlig">Markedsføringsansvarlig</option>
                          </select>
                        </div>
                        <div className="flex flex-col">
                          <label className="font-medium text-gray-900">Opptak</label>
                          <input
                            type="text"
                            value={profileData.admissionDate}
                            onChange={(e) =>
                              setProfileData((prev) => ({
                                ...prev,
                                admissionDate: e.target.value.toUpperCase(),
                              }))
                            }
                            className="custom-input"
                            pattern="\d{4}[HV]"
                            maxLength={5}
                            title="Bruk formatet ÅÅÅÅH eller ÅÅÅÅV"
                          />
                        </div>
                      </>
                    )}
                    {[
                      { label: "Jobb", key: "workplace", value: profileData.workplace },
                      { label: "Tidligere Arbeidserfaring", key: "earlierWorkplace", value: profileData.earlierWorkplace },
                      { label: "Ferdigheter", key: "properties", value: profileData.properties },
                      { label: "Verv", key: "position", value: profileData.position },
                      { label: "Tidligere Verv", key: "earlierPositions", value: profileData.earlierPositions },
                    ].map((field, index) => (
                      <div className="w-full" key={index}>
                        <div className="bg-white shadow rounded-lg p-6">
                          <div className="flex justify-between items-center">
                            <h3 className="font-medium text-gray-900">{field.label}</h3>
                            <button
                              type="button"
                              className="text-gray-700 hover:text-gray-900"
                              onClick={() =>
                                setProfileData((prev) => ({
                                  ...prev,
                                  [`show${field.key}`]: !prev[`show${field.key}`],
                                }))
                              }
                            >
                              {profileData[`show${field.key}`] ? "Lukk" : "Åpne"}
                            </button>
                          </div>
                          <div
                            className={`overflow-hidden transition-all duration-300 ease-in-out ${
                              profileData[`show${field.key}`] ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
                            }`}
                          >
                            <div className="mt-4">
                              <input
                                type="text"
                                placeholder={`Skriv inn ${field.label.toLowerCase()} og trykk Enter`}
                                onKeyDown={(e) => handleAddToList(field.key, e)}
                                className="w-full rounded p-2 text-gray-800 placeholder-gray-600 border border-gray-300"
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
            disabled={loadingSave}
          >
              {loadingSave ? "Lagrer..." : "Lagre"}
            </button>
          {isCurrentUserAdmin && paramId && (
            <div className="mt-6">
              <button
                type="button"
                className={`w-full rounded-md border border-red-600 px-4 py-2 text-red-600 hover:bg-red-50 transition ${deletingMember ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={handleDeleteMember}
                disabled={deletingMember}
              >
                {deletingMember ? "Sletter..." : "Slett medlem"}
              </button>
              <p className="mt-2 text-sm text-gray-600">
                Sletting fjerner medlemmet fra systemet, whitelist og innlogging.
              </p>
              {deleteError && (
                <p className="mt-2 text-sm text-red-600">{deleteError}</p>
              )}
            </div>
          )}

          </div>
        </form>
      </section>
    </div>
    </Suspense>
  );
};

export default EditProfilePage;
