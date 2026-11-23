"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth, authFetch } from "@lib/client/useAuth";
import { safeUrl } from "@lib/memberView";

const InfoRow = ({ label, value, hide }) => {
  if (hide || !value) return null;
  return (
    <div className="profile-row">
      <span className="profile-row__label">{label}</span>
      <span className="profile-row__value">{value}</span>
    </div>
  );
};

const TagRow = ({ label, items }) => {
  if (!items || items.length === 0) return null;
  return (
    <div className="profile-row">
      <span className="profile-row__label">{label}</span>
      <div className="profile-tags">
        {items.map((item, i) => (
          <span key={i} className="profile-tag">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

const Profile = ({ id }) => {
  const { user, loading: authLoading } = useAuth();
  const isUserLoggedIn = !!user;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await authFetch(`/api/profile?id=${id}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kunne ikke hente profilen. Prøv å laste siden på nytt.");
      if (result.error) throw new Error(result.error);

      const processData = (value) =>
        Array.isArray(value)
          ? value
          : value
          ? value.split(",").map((item) => item.trim()).filter(Boolean)
          : [];

      setIsOwnProfile(!!result.isOwner);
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

  if (authLoading) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isUserLoggedIn) {
    return (
      <p className="connect-empty">Logg inn for å se profilen.</p>
    );
  }

  if (error) {
    return (
      <div className="connect-empty">
        <p style={{ color: "#fca5a5", marginBottom: 16 }}>{error}</p>
        <Link href="/connect" className="btn-primary">
          Tilbake til medlemskatalogen
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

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
  ]
    .map((s) => ({ ...s, url: safeUrl(s.url) }))
    .filter((s) => s.url);

  const locationParts = [];
  if (!address_hide && address) locationParts.push(address);
  const cityLine = [];
  if (!postalCode_hide && postalCode) cityLine.push(postalCode);
  if (!city_hide && city) cityLine.push(city);
  if (cityLine.length) locationParts.push(cityLine.join(" "));
  const locationText = locationParts.join(", ");

  return (
    <div className="profile-shell">
      <aside className="profile-card hero">
        <div className="profile-avatar">
          <Image
            src={profilePicture || "/assets/images/logo_white.png"}
            alt={`Profilbilde av ${firstName} ${lastName}`}
            width={300}
            height={300}
            priority
          />
        </div>

        <h1 className="profile-name">
          {firstName} {lastName}
        </h1>

        {(boardRole || status) && (
          <p className="profile-role">{boardRole || status}</p>
        )}

        {locationText && <p className="profile-location">{locationText}</p>}

        {socialLinks.length > 0 && (
          <div className="profile-socials">
            {socialLinks.map(({ url, icon, label }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="profile-social"
              >
                <Image src={icon} width={22} height={22} alt="" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}

        {updatedAt && (
          <p className="profile-meta-note">
            Sist oppdatert {new Date(updatedAt).toLocaleDateString("nb-NO")}
            {updatedBy === "admin"
              ? " · av admin"
              : updatedBy === "self" && isOwnProfile
              ? " · av deg"
              : ""}
          </p>
        )}

        {isOwnProfile && (
          <Link href="/connect/edit-profile" className="btn-primary profile-edit-btn">
            Rediger profil
          </Link>
        )}
      </aside>

      <div className="profile-card-stack">
        <section className="profile-card profile-section">
          <h3>Kontakt</h3>
          <InfoRow label="E-post" value={mail} hide={mail_hide} />
          <InfoRow label="Telefon" value={number} hide={number_hide} />
          <InfoRow
            label="Alt. e-post"
            value={alternativeMail}
            hide={alternativeMail_hide}
          />
          <InfoRow label="Fra" value={hometown} />
        </section>

        <section className="profile-card profile-section">
          <h3>Akademisk</h3>
          <InfoRow label="Studie" value={study} />
          <InfoRow label="Opptak" value={admissionDate} />
          <InfoRow label="Fødselsdato" value={birthDate} />
          {status === "Alumni" && (
            <InfoRow label="Studieslutt" value={graduation} />
          )}
          {exchange && <InfoRow label="Utveksling" value={exchange} />}
        </section>

        {(workplace?.length ||
          earlierWorkplace?.length ||
          position?.length ||
          earlierPositions?.length ||
          properties?.length) > 0 && (
          <section className="profile-card profile-section">
            <h3>Erfaring</h3>
            <TagRow label="Jobb" items={workplace} />
            <TagRow label="Tidligere jobb" items={earlierWorkplace} />
            <TagRow label="Verv" items={position} />
            <TagRow label="Tidligere verv" items={earlierPositions} />
            <TagRow label="Ferdigheter" items={properties} />
          </section>
        )}
      </div>
    </div>
  );
};

export default Profile;
