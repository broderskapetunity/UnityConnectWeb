"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useAuth, authFetch } from "@lib/client/useAuth";
import { imageFileToDataUrl } from "@lib/client/image";

const SOCIAL_FIELDS = [
  { icon: "/assets/icons/linkedIn.svg", field: "linkedIn", placeholder: "Lenke til LinkedIn" },
  { icon: "/assets/icons/instagram.svg", field: "instagram", placeholder: "Lenke til Instagram" },
  { icon: "/assets/icons/facebook.svg", field: "facebook", placeholder: "Lenke til Facebook" },
  { icon: "/assets/icons/x.svg", field: "x", placeholder: "Lenke til X" },
];

const HIDABLE_FIELDS = [
  { label: "Adresse", key: "address", hideKey: "address_hide" },
  { label: "Postnummer", key: "postalCode", hideKey: "postalCode_hide" },
  { label: "Poststed", key: "city", hideKey: "city_hide" },
  { label: "Telefon", key: "number", hideKey: "number_hide" },
  { label: "Alternativ e-post", key: "alternativeMail", hideKey: "alternativeMail_hide" },
];

const TEXT_FIELDS = [
  { label: "Fornavn", key: "firstName" },
  { label: "Etternavn", key: "lastName" },
  { label: "Hjemsted", key: "hometown" },
  { label: "Fødselsdato", key: "birthDate" },
  { label: "Studie", key: "study" },
  { label: "Utveksling", key: "exchange" },
  { label: "Studieslutt", key: "graduation" },
];

const LIST_FIELDS = [
  { label: "Jobb", key: "workplace" },
  { label: "Tidligere jobb", key: "earlierWorkplace" },
  { label: "Ferdigheter", key: "properties" },
  { label: "Verv", key: "position" },
  { label: "Tidligere verv", key: "earlierPositions" },
];

const initialProfile = {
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
};

const EditProfilePage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramId = searchParams.get("id");

  const { user, member, isAdmin, loading: authLoading, refresh } = useAuth();
  const authUserId = user?.id;
  const ownMemberId = member?.id;

  const [userId, setUserId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [profileData, setProfileData] = useState(initialProfile);
  const [loadingSave, setLoadingSave] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ type: "", text: "" });
  const [deletingMember, setDeletingMember] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [newMail, setNewMail] = useState("");
  const [originalMail, setOriginalMail] = useState("");
  const [openLists, setOpenLists] = useState({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/connect/sign-in");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    const loadMember = async () => {
      if (authLoading || !authUserId) return;

      try {
        let editingId = null;

        if (paramId && isAdmin) {
          editingId = paramId;
        } else if (ownMemberId) {
          editingId = ownMemberId;
        } else {
          setErrorMessage(
            "Vi fant ingen medlemsprofil knyttet til e-posten din. Ta kontakt med en admin."
          );
          setLoading(false);
          return;
        }

        const resp = await authFetch(`/api/profile?id=${editingId}`);
        const json = await resp.json();
        if (!resp.ok) {
          setErrorMessage(json.error || "Kunne ikke hente medlemmet.");
          setLoading(false);
          return;
        }

        const userData = json.member || {};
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
        setErrorMessage("Kunne ikke hente profilen: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    loadMember();
    // Avhenger bare av ID-er, ikke objekter – ellers ble skjemaet lastet på
    // nytt (og ulagrede endringer borte) hver gang innloggingen ble fornyet.
  }, [authLoading, authUserId, ownMemberId, paramId, isAdmin]);

  useEffect(() => {
    if (profileData.mail && profileData.mail.trim() !== "") {
      setMemberEmail(profileData.mail.trim());
    }
  }, [profileData.mail]);

  const setField = useCallback((key, value) => {
    setProfileData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleHideField = useCallback((field) => {
    setProfileData((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const addToList = useCallback((key, input) => {
    const newValue = input.value.trim();
    input.value = "";
    if (!newValue) return;
    setProfileData((prev) => {
      const list = prev[key] || [];
      if (list.some((v) => v.toLowerCase() === newValue.toLowerCase())) return prev;
      return { ...prev, [key]: [...list, newValue] };
    });
  }, []);

  const handleAddToList = useCallback((key, e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addToList(key, e.target);
    }
  }, [addToList]);

  const handleRemoveFromList = useCallback((key, index) => {
    setProfileData((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  }, []);

  const handleImageSelection = useCallback(async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSaveMessage({ type: "error", text: "Velg en bildefil (JPG eller PNG)." });
      return;
    }
    try {
      // Skaleres ned i nettleseren, så store mobilbilder ikke stopper på
      // størrelsesgrensen for opplasting.
      setSelectedImage(await imageFileToDataUrl(file, 800));
    } catch {
      setSaveMessage({ type: "error", text: "Kunne ikke lese bildet. Prøv et annet." });
    }
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoadingSave(true);
    setSaveMessage({ type: "", text: "" });

    if (
      isAdmin &&
      profileData.admissionDate &&
      !/^[0-9]{4}[HV]$/.test(profileData.admissionDate.trim())
    ) {
      setSaveMessage({
        type: "error",
        text: "Opptak må skrives som ÅÅÅÅH eller ÅÅÅÅV, f.eks. 2025H",
      });
      setLoadingSave(false);
      return;
    }

    const emailChanged =
      isAdmin &&
      paramId &&
      newMail.trim().toLowerCase() !== originalMail.toLowerCase();

    try {
      const profileResponse = await authFetch("/api/edit-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileData,
          userId,
          profilePicture: selectedImage,
          editedBySelf: !paramId,
          ...(emailChanged ? { newMail: newMail.trim() } : {}),
        }),
      });
      if (!profileResponse.ok) {
        let errorMsg = "Kunne ikke lagre profilen. Prøv igjen.";
        try {
          const data = await profileResponse.json();
          errorMsg = data.error || errorMsg;
        } catch {
          // ignore
        }
        throw new Error(errorMsg);
      }

      setSaveMessage({ type: "success", text: "Profilen er lagret." });
      if (!paramId) refresh();

      if (emailChanged) {
        setOriginalMail(newMail.trim().toLowerCase());
        setMemberEmail(newMail.trim().toLowerCase());
        setProfileData((prev) => ({
          ...prev,
          mail: newMail.trim().toLowerCase(),
        }));
      }

      setTimeout(() => {
        if (paramId && isAdmin) {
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
    if (!isAdmin || !userId || !paramId) return;

    const confirmed = window.confirm(
      "Er du sikker på at du vil slette dette medlemmet? Dette kan ikke angres."
    );
    if (!confirmed) return;

    setDeletingMember(true);
    setDeleteError("");
    try {
      const response = await authFetch("/api/admin/delete-member", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: userId, email: memberEmail }),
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
  }, [isAdmin, memberEmail, paramId, router, userId]);

  if (authLoading || loading) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

  if (errorMessage) {
    const cameFromAdmin = paramId && isAdmin;
    return (
      <div className="connect-empty">
        <p style={{ color: "#fca5a5", marginBottom: 16 }}>{errorMessage}</p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => router.push(cameFromAdmin ? "/connect/admin" : "/connect")}
        >
          {cameFromAdmin ? "Tilbake til admin-panelet" : "Tilbake til medlemskatalogen"}
        </button>
      </div>
    );
  }

  return (
    <Suspense fallback={<p className="connect-empty">Laster...</p>}>
      <header className="connect-hero" style={{ marginBottom: 28 }}>
        <span className="connect-hero__eyebrow">Profil</span>
        <h1>{paramId ? "Rediger medlem" : "Rediger profilen din"}</h1>
        <p>
          {paramId
            ? "Oppdater opplysningene til medlemmet. E-postadressen brukes til innlogging."
            : "Hold opplysningene dine oppdatert, så er du lett å finne for resten av broderskapet."}
        </p>
      </header>

      {saveMessage.text && (
        <div
          className={`admin-callout ${
            saveMessage.type === "error" ? "" : "success"
          }`}
          style={{ marginBottom: 16 }}
        >
          {saveMessage.text}
        </div>
      )}

      <form onSubmit={handleSave} className="edit-shell">
        <aside className="edit-card">
          <div className="edit-image-block">
            <div className="image-container">
              <Image
                src={
                  selectedImage ||
                  profileData.profilePicture ||
                  "/assets/images/logo_white.png"
                }
                alt="Profilbilde"
                width={300}
                height={300}
              />
            </div>
            <label htmlFor="profileImage" className="edit-pick-btn">
              Velg bilde
              <input
                id="profileImage"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelection}
                style={{ display: "none" }}
              />
            </label>
          </div>

          <div className="edit-section">
            <p className="edit-section__title">Sosiale medier</p>
            {SOCIAL_FIELDS.map((s) => (
              <div key={s.field} className="edit-social-row">
                <Image src={s.icon} alt="" aria-hidden="true" width={22} height={22} />
                <input
                  type="text"
                  value={profileData[s.field] || ""}
                  onChange={(e) => setField(s.field, e.target.value)}
                  className="edit-input"
                  placeholder={s.placeholder}
                />
              </div>
            ))}
          </div>
        </aside>

        <div className="edit-card">
          <div className="edit-section">
            <p className="edit-section__title">Innlogging</p>
            {isAdmin && paramId ? (
              <div className="edit-field">
                <label htmlFor="newMail">E-post (innlogging)</label>
                <input
                  id="newMail"
                  type="email"
                  value={newMail}
                  onChange={(e) => setNewMail(e.target.value)}
                  className="edit-input"
                />
                {newMail.trim().toLowerCase() !== originalMail.toLowerCase() && (
                  <p className="admin-callout info" style={{ marginTop: 8 }}>
                    E-posten oppdateres i innloggingen, whitelisten og medlemsprofilen.
                  </p>
                )}
              </div>
            ) : (
              <div className="edit-field">
                <label htmlFor="mail-readonly">E-post</label>
                <div className="edit-row">
                  <input
                    id="mail-readonly"
                    type="email"
                    value={profileData.mail || ""}
                    className="edit-input"
                    readOnly
                  />
                  <button
                    type="button"
                    className={`edit-toggle ${profileData.mail_hide ? "" : "active"}`}
                    aria-pressed={!profileData.mail_hide}
                    title={
                      profileData.mail_hide
                        ? "Bare du og styret ser e-posten"
                        : "Synlig for andre medlemmer"
                    }
                    onClick={() => toggleHideField("mail_hide")}
                  >
                    {profileData.mail_hide ? "Skjult" : "Synlig"}
                  </button>
                </div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 4 }}>
                  Ta kontakt med en admin for å endre e-postadressen.
                </p>
              </div>
            )}
          </div>

          <div className="edit-section">
            <p className="edit-section__title">Kontakt og synlighet</p>
            {HIDABLE_FIELDS.map((field) => (
              <div key={field.key} className="edit-field">
                <label htmlFor={field.key}>{field.label}</label>
                <div className="edit-row">
                  <input
                    id={field.key}
                    type="text"
                    value={profileData[field.key] || ""}
                    onChange={(e) => setField(field.key, e.target.value)}
                    className="edit-input"
                  />
                  <button
                    type="button"
                    className={`edit-toggle ${
                      profileData[field.hideKey] ? "" : "active"
                    }`}
                    aria-pressed={!profileData[field.hideKey]}
                    title={
                      profileData[field.hideKey]
                        ? "Bare du og styret ser dette"
                        : "Synlig for andre medlemmer"
                    }
                    onClick={() => toggleHideField(field.hideKey)}
                  >
                    {profileData[field.hideKey] ? "Skjult" : "Synlig"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="edit-section">
            <p className="edit-section__title">Personalia</p>
            {TEXT_FIELDS.map((field) => (
              <div key={field.key} className="edit-field">
                <label htmlFor={`f-${field.key}`}>{field.label}</label>
                <input
                  id={`f-${field.key}`}
                  type="text"
                  value={profileData[field.key] || ""}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="edit-input"
                />
              </div>
            ))}
          </div>

          {isAdmin && (
            <div className="edit-section">
              <p className="edit-section__title">Admin</p>
              <div className="edit-field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  value={profileData.status || "Medlem"}
                  onChange={(e) => setField("status", e.target.value)}
                  className="edit-select"
                >
                  <option value="Medlem">Medlem</option>
                  <option value="Alumni">Alumni</option>
                  <option value="Ekskludert">Ekskludert</option>
                </select>
              </div>
              <div className="edit-field">
                <label htmlFor="boardRole">Styrerolle</label>
                <select
                  id="boardRole"
                  value={profileData.boardRole || ""}
                  onChange={(e) => setField("boardRole", e.target.value)}
                  className="edit-select"
                >
                  <option value="">Ingen</option>
                  <option value="President">President</option>
                  <option value="HR">HR</option>
                  <option value="Økonomiansvarlig">Økonomiansvarlig</option>
                  <option value="Arrangementansvarlig">Arrangementansvarlig</option>
                  <option value="Markedsføringsansvarlig">Markedsføringsansvarlig</option>
                </select>
              </div>
              <div className="edit-field">
                <label htmlFor="admission">Opptak</label>
                <input
                  id="admission"
                  type="text"
                  value={profileData.admissionDate || ""}
                  onChange={(e) =>
                    setField("admissionDate", e.target.value.toUpperCase())
                  }
                  className="edit-input"
                  pattern="\d{4}[HV]"
                  maxLength={5}
                  title="Bruk formatet ÅÅÅÅH eller ÅÅÅÅV"
                  placeholder="2025H"
                />
              </div>
            </div>
          )}

          <div className="edit-section">
            <p className="edit-section__title">Erfaring og ferdigheter</p>
            {LIST_FIELDS.map((field) => {
              const isOpen = openLists[field.key] !== false;
              const items = Array.isArray(profileData[field.key])
                ? profileData[field.key]
                : [];
              return (
                <div
                  key={field.key}
                  className="edit-collapsible"
                  style={{ marginBottom: 12 }}
                >
                  <div
                    className="edit-collapsible-header"
                    onClick={() =>
                      setOpenLists((prev) => ({
                        ...prev,
                        [field.key]: !isOpen,
                      }))
                    }
                  >
                    <h4>
                      {field.label}{" "}
                      <span style={{ marginLeft: 6, color: "rgba(255,255,255,0.4)" }}>
                        ({items.length})
                      </span>
                    </h4>
                    <span>{isOpen ? "Lukk" : "Åpne"}</span>
                  </div>
                  {isOpen && (
                    <>
                      <div style={{ marginTop: 12 }}>
                        <input
                          type="text"
                          placeholder={`Legg til ${field.label.toLowerCase()} og trykk Enter`}
                          onKeyDown={(e) => handleAddToList(field.key, e)}
                          // Tekst som er skrevet inn uten Enter skal ikke forsvinne
                          onBlur={(e) => addToList(field.key, e.target)}
                          enterKeyHint="done"
                          className="edit-input"
                        />
                      </div>
                      {items.length > 0 && (
                        <div className="edit-chip-list">
                          {items.map((item, i) => (
                            <span key={`${item}-${i}`} className="edit-chip">
                              {item}
                              <button
                                type="button"
                                onClick={() => handleRemoveFromList(field.key, i)}
                                aria-label={`Fjern ${item}`}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="edit-actions">
            <button type="submit" className="btn-primary" disabled={loadingSave}>
              {loadingSave ? "Lagrer..." : "Lagre endringer"}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => router.back()}
            >
              Avbryt
            </button>
            {isAdmin && paramId && (
              <button
                type="button"
                className="btn-danger"
                onClick={handleDeleteMember}
                disabled={deletingMember}
              >
                {deletingMember ? "Sletter..." : "Slett medlem"}
              </button>
            )}
          </div>
          {deleteError && (
            <p className="admin-callout" style={{ marginTop: 12 }}>
              {deleteError}
            </p>
          )}
          {isAdmin && paramId && (
            <p
              style={{
                marginTop: 12,
                fontSize: 12,
                color: "rgba(255,255,255,0.4)",
              }}
            >
              Sletting fjerner medlemmet fra systemet, whitelisten og innloggingen.
            </p>
          )}
        </div>
      </form>
    </Suspense>
  );
};

export default EditProfilePage;
