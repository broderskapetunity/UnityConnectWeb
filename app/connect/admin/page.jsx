"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AdminContentEditor from "@components/connect/AdminContentEditor";
import { useAuth, authFetch } from "@lib/client/useAuth";
import { useRefetchOnFocus } from "@lib/client/useRefetchOnFocus";

function parseAdmissionDate(admissionDate) {
  if (!admissionDate || admissionDate.length < 5) return Infinity;
  const year = parseInt(admissionDate.slice(0, 4));
  const season = admissionDate.slice(4).toUpperCase();
  if (season === "V") return year;
  if (season === "H") return year + 0.5;
  return Infinity;
}

const STATUS_FILTERS = [
  { value: "alle", label: "Alle" },
  { value: "medlem", label: "Medlem" },
  { value: "alumni", label: "Alumni" },
  { value: "ekskludert", label: "Ekskludert" },
];

const ADMIN_FILTERS = [
  { value: "all", label: "Alle roller" },
  { value: "admin", label: "Admin" },
  { value: "non-admin", label: "Ikke admin" },
];

const TABS = [
  { key: "medlemmer", label: "Medlemmer" },
  { key: "innhold", label: "Sideinnhold" },
  { key: "statistikk", label: "Statistikk" },
];

const AdminPage = () => {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("alle");
  const [adminFilter, setAdminFilter] = useState("all");
  const [newMember, setNewMember] = useState({
    firstName: "",
    lastName: "",
    email: "",
    admissionDate: "",
  });
  const [addingMember, setAddingMember] = useState(false);
  const [addError, setAddError] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState("medlemmer");
  const [statsData, setStatsData] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [notRegSort, setNotRegSort] = useState({ key: "firstName", dir: "asc" });
  const [regNotUpdSort, setRegNotUpdSort] = useState({ key: "firstName", dir: "asc" });
  const [kullSort, setKullSort] = useState({ key: "opptak", dir: "desc" });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/connect/sign-in");
      return;
    }
    if (!isAdmin) {
      router.push("/connect");
      return;
    }
    fetchMembers();
  }, [authLoading, user, isAdmin, router]);

  // Hent listen på nytt når fanen får fokus igjen, slik at den ikke viser
  // medlemmer som er slettet i mellomtiden (f.eks. etter tilbake-navigering).
  useRefetchOnFocus(() => {
    if (!authLoading && user && isAdmin) fetchMembers({ silent: true });
  });

  // Sekvensnummer så et tregt svar ikke overskriver et nyere (f.eks. en
  // stille fokus-oppdatering som kommer inn etter en optimistisk endring).
  const fetchSeqRef = useRef(0);

  const fetchMembers = async ({ silent = false } = {}) => {
    const seq = ++fetchSeqRef.current;
    if (!silent) setLoading(true);
    try {
      const res = await authFetch("/api/membercards?search=");
      if (!res.ok) throw new Error("Kunne ikke hente medlemmer");
      const json = await res.json();
      const data = json.members || [];
      const sorted = [...data].sort((a, b) => {
        return parseAdmissionDate(b.admissionDate) - parseAdmissionDate(a.admissionDate);
      });
      if (seq === fetchSeqRef.current) setMembers(sorted);
    } catch (err) {
      console.error("Feil ved henting av medlemmer:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const toggleAdmin = async (memberId, value) => {
    try {
      const res = await authFetch("/api/edit-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: memberId, isAdmin: value, editedBySelf: false }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Kunne ikke oppdatere admin-status");
      }
      // Ugyldiggjør pågående hentinger så et tregt svar ikke ruller tilbake
      // den optimistiske oppdateringen under.
      fetchSeqRef.current++;
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, isAdmin: value } : m))
      );
    } catch (err) {
      console.error("Feil ved oppdatering av adminstatus:", err);
      alert(err.message);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddingMember(true);
    setAddError("");
    try {
      const res = await authFetch("/api/admin/add-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: newMember.firstName,
          lastName: newMember.lastName,
          email: newMember.email,
          admissionDate: newMember.admissionDate,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Kunne ikke legge til medlem");
      }
      setNewMember({ firstName: "", lastName: "", email: "", admissionDate: "" });
      await fetchMembers();
    } catch (err) {
      console.error("Feil ved oppretting av medlem:", err);
      setAddError(err.message);
    } finally {
      setAddingMember(false);
    }
  };

  const normalizeStatus = (s) => {
    if (!s) return "";
    const lower = s.toLowerCase();
    if (lower === "exkludert") return "ekskludert";
    return lower;
  };

  const filteredMembers = members.filter((member) => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const email = (member.mail || member.email || "").toLowerCase();
    const admission = (member.admissionDate || "").toLowerCase();
    const searchText = search.toLowerCase();
    const matchesSearch =
      fullName.includes(searchText) ||
      email.includes(searchText) ||
      admission.includes(searchText);
    const status = normalizeStatus(member.status);
    const matchesStatus = statusFilter === "alle" ? true : status === statusFilter;
    const matchesAdmin =
      adminFilter === "all" ||
      (adminFilter === "admin" ? member.isAdmin === true : !member.isAdmin);
    return matchesSearch && matchesStatus && matchesAdmin;
  });

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await authFetch("/api/admin/member-stats");
      if (res.ok) {
        const data = await res.json();
        setStatsData(data.members);
      }
    } catch (err) {
      console.error("Feil ved henting av statistikk:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  const toggleSort = (setter, current, key) => {
    setter({
      key,
      dir: current.key === key && current.dir === "asc" ? "desc" : "asc",
    });
  };

  const sortList = (list, { key, dir }) => {
    return [...list].sort((a, b) => {
      let valA, valB;
      if (key === "firstName") {
        valA = `${a.firstName || ""} ${a.lastName || ""}`.toLowerCase();
        valB = `${b.firstName || ""} ${b.lastName || ""}`.toLowerCase();
      } else if (key === "mail") {
        valA = (a.mail || "").toLowerCase();
        valB = (b.mail || "").toLowerCase();
      } else if (key === "admissionDate") {
        valA = a.admissionDate || "zzzz";
        valB = b.admissionDate || "zzzz";
      } else if (key === "status") {
        valA = (a.status || "").toLowerCase();
        valB = (b.status || "").toLowerCase();
      } else if (key === "updatedAt") {
        valA = a.updatedAt || "";
        valB = b.updatedAt || "";
      } else {
        valA = a[key] || "";
        valB = b[key] || "";
      }
      if (valA < valB) return dir === "asc" ? -1 : 1;
      if (valA > valB) return dir === "asc" ? 1 : -1;
      return 0;
    });
  };

  const SortHeader = ({ label, sortKey, current, onToggle }) => {
    const active = current.key === sortKey;
    return (
      <th onClick={() => onToggle(sortKey)}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {label}
          <span style={{ opacity: active ? 1 : 0.3, fontSize: 9 }}>
            {active && current.dir === "asc"
              ? "▲"
              : active && current.dir === "desc"
              ? "▼"
              : "▲▼"}
          </span>
        </span>
      </th>
    );
  };

  if (authLoading || loading) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await authFetch("/api/admin/export-members");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Kunne ikke hente eksportfil.");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `members_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Feil ved eksport:", err);
      alert(err.message || "Kunne ikke laste ned data.");
    } finally {
      setExporting(false);
    }
  };

  const renderStatusPill = (status) => {
    const s = normalizeStatus(status);
    const klass =
      s === "medlem"
        ? "medlem"
        : s === "alumni"
        ? "alumni"
        : s === "ekskludert"
        ? "ekskludert"
        : "neutral";
    return <span className={`admin-pill ${klass}`}>{status || "—"}</span>;
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <span className="connect-hero__eyebrow">Adminpanel</span>
        <h1>Forvalt broderskapet</h1>
      </header>

      <div className="admin-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              if (tab.key === "statistikk" && !statsData && !statsLoading) {
                fetchStats();
              }
            }}
            className={`admin-tab ${activeTab === tab.key ? "active" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "medlemmer" && (
        <>
          <div className="admin-toolbar">
            <div className="connect-search">
              <span className="connect-search__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Søk på navn, e-post eller opptak..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Søk i medlemmer"
              />
            </div>

            <div className="admin-chip-row">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setStatusFilter(s.value)}
                  className={`admin-chip ${statusFilter === s.value ? "active" : ""}`}
                >
                  {s.label}
                </button>
              ))}
              <span className="admin-chip-divider" />
              {ADMIN_FILTERS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAdminFilter(opt.value)}
                  className={`admin-chip ${adminFilter === opt.value ? "active" : ""}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="admin-actions">
              <button
                type="button"
                onClick={handleExport}
                className="btn-ghost"
                disabled={exporting}
              >
                {exporting ? "Eksporterer..." : "Eksporter CSV"}
              </button>
              <button
                type="button"
                onClick={() => setAddOpen((o) => !o)}
                className="btn-primary"
              >
                {addOpen ? "Skjul skjema" : "Legg til medlem"}
              </button>
              <span className="admin-count">
                {filteredMembers.length} av {members.length}
              </span>
            </div>
          </div>

          {addOpen && (
            <form className="admin-add-form" onSubmit={handleAddMember}>
              <input
                type="text"
                placeholder="Fornavn"
                value={newMember.firstName}
                onChange={(e) =>
                  setNewMember((prev) => ({ ...prev, firstName: e.target.value }))
                }
                className="edit-input"
                required
              />
              <input
                type="text"
                placeholder="Etternavn"
                value={newMember.lastName}
                onChange={(e) =>
                  setNewMember((prev) => ({ ...prev, lastName: e.target.value }))
                }
                className="edit-input"
                required
              />
              <input
                type="email"
                placeholder="E-post"
                value={newMember.email}
                onChange={(e) =>
                  setNewMember((prev) => ({ ...prev, email: e.target.value }))
                }
                className="edit-input"
                required
              />
              <input
                type="text"
                placeholder="Opptak (2025H)"
                value={newMember.admissionDate}
                onChange={(e) =>
                  setNewMember((prev) => ({
                    ...prev,
                    admissionDate: e.target.value.toUpperCase(),
                  }))
                }
                className="edit-input"
                pattern="\d{4}[HV]"
                maxLength={5}
                title="Bruk formatet ÅÅÅÅH eller ÅÅÅÅV"
              />
              <button type="submit" className="btn-primary" disabled={addingMember}>
                {addingMember ? "Legger til..." : "Legg til"}
              </button>
              {addError && (
                <p className="admin-callout" style={{ gridColumn: "1 / -1" }}>
                  {addError}
                </p>
              )}
            </form>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Navn</th>
                  <th>E-post</th>
                  <th>Status</th>
                  <th>Opptak</th>
                  <th>Rolle</th>
                  <th style={{ textAlign: "right" }}>Handlinger</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => {
                  const isSelf = member.mail === user?.email;
                  return (
                    <tr key={member.id}>
                      <td>
                        <div className="name">
                          <Image
                            src={member.photoUrl || "/assets/images/logo_white.png"}
                            unoptimized
                            alt=""
                            width={38}
                            height={38}
                          />
                          <span>
                            {member.firstName} {member.lastName}
                          </span>
                        </div>
                      </td>
                      <td>{member.mail || member.email || "—"}</td>
                      <td>{renderStatusPill(member.status)}</td>
                      <td>{member.admissionDate || "—"}</td>
                      <td>
                        {member.isAdmin && (
                          <span className="admin-pill admin">Admin</span>
                        )}
                        {member.boardRole && (
                          <span
                            className="admin-pill role"
                            style={{ marginLeft: member.isAdmin ? 6 : 0 }}
                          >
                            {member.boardRole}
                          </span>
                        )}
                      </td>
                      <td>
                        {!isSelf ? (
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(`/connect/edit-profile?id=${member.id}`)
                              }
                            >
                              Rediger
                            </button>
                            <button
                              type="button"
                              className="ghost"
                              onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                            >
                              {member.isAdmin ? "Fjern admin" : "Gjør admin"}
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
                            Deg
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="admin-mobile">
            {filteredMembers.map((member) => {
              const isSelf = member.mail === user?.email;
              return (
                <div className="admin-mobile-card" key={member.id}>
                  <div className="head">
                    <Image
                      src={member.photoUrl || "/assets/images/logo_white.png"}
                            unoptimized
                      alt=""
                      width={44}
                      height={44}
                    />
                    <div>
                      <div className="name">
                        {member.firstName} {member.lastName}
                      </div>
                      <div className="email">{member.mail || member.email}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                    {renderStatusPill(member.status)}
                    {member.admissionDate && (
                      <span className="admin-pill neutral">{member.admissionDate}</span>
                    )}
                    {member.isAdmin && <span className="admin-pill admin">Admin</span>}
                    {member.boardRole && (
                      <span className="admin-pill role">{member.boardRole}</span>
                    )}
                  </div>
                  {!isSelf ? (
                    <div className="admin-row-actions" style={{ justifyContent: "stretch" }}>
                      <button
                        type="button"
                        style={{ flex: 1 }}
                        onClick={() =>
                          router.push(`/connect/edit-profile?id=${member.id}`)
                        }
                      >
                        Rediger
                      </button>
                      <button
                        type="button"
                        style={{ flex: 1 }}
                        className="ghost"
                        onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                      >
                        {member.isAdmin ? "Fjern admin" : "Gjør admin"}
                      </button>
                    </div>
                  ) : (
                    <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", textAlign: "center" }}>
                      Din bruker
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {filteredMembers.length === 0 && (
            <p className="connect-empty">Ingen medlemmer matcher søket.</p>
          )}
        </>
      )}

      {activeTab === "innhold" && (
        <div style={{ marginTop: 8 }}>
          <AdminContentEditor />
        </div>
      )}

      {activeTab === "statistikk" && (
        <div>
          {statsLoading && (
            <div className="connect-empty">
              <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
            </div>
          )}
          {!statsData && !statsLoading && (
            <div className="connect-empty">
              <button type="button" onClick={fetchStats} className="btn-primary">
                Last inn statistikk
              </button>
            </div>
          )}
          {statsData &&
            (() => {
              const total = statsData.length;
              const byStatus = {
                medlem: statsData.filter((m) => normalizeStatus(m.status) === "medlem").length,
                alumni: statsData.filter((m) => normalizeStatus(m.status) === "alumni").length,
                ekskludert: statsData.filter((m) => normalizeStatus(m.status) === "ekskludert").length,
              };
              byStatus.ukjent = total - byStatus.medlem - byStatus.alumni - byStatus.ekskludert;

              const registeredCount = statsData.filter((m) => m.hasAuthAccount).length;
              const updatedBySelfCount = statsData.filter(
                (m) => m.hasAuthAccount && m.updatedBy === "self"
              ).length;
              const notRegistered = statsData.filter((m) => !m.hasAuthAccount);
              const registeredNotUpdated = statsData.filter(
                (m) => m.hasAuthAccount && m.updatedBy !== "self"
              );

              const activeMembers = statsData.filter(
                (m) => normalizeStatus(m.status) === "medlem"
              );
              const activeRegistered = activeMembers.filter((m) => m.hasAuthAccount).length;
              const activeUpdatedBySelf = activeMembers.filter(
                (m) => m.hasAuthAccount && m.updatedBy === "self"
              ).length;

              const byAdmission = {};
              statsData.forEach((m) => {
                const key = m.admissionDate || "Ukjent";
                if (!byAdmission[key])
                  byAdmission[key] = {
                    opptak: key,
                    total: 0,
                    registered: 0,
                    updatedSelf: 0,
                  };
                byAdmission[key].total++;
                if (m.hasAuthAccount) byAdmission[key].registered++;
                if (m.hasAuthAccount && m.updatedBy === "self") byAdmission[key].updatedSelf++;
              });
              const kullRows = Object.values(byAdmission);
              const sortedKull = [...kullRows].sort((a, b) => {
                let valA, valB;
                if (kullSort.key === "opptak") {
                  valA = a.opptak === "Ukjent" ? "zzzz" : a.opptak;
                  valB = b.opptak === "Ukjent" ? "zzzz" : b.opptak;
                } else {
                  valA = a[kullSort.key] ?? 0;
                  valB = b[kullSort.key] ?? 0;
                }
                if (valA < valB) return kullSort.dir === "asc" ? -1 : 1;
                if (valA > valB) return kullSort.dir === "asc" ? 1 : -1;
                return 0;
              });

              const fieldStats = [
                { label: "Profilbilde", check: (m) => !!m.photoUrl },
                { label: "Telefon", check: (m) => !!m.number },
                { label: "LinkedIn", check: (m) => !!m.linkedIn },
                { label: "Studie", check: (m) => !!m.study },
                { label: "Fødselsdato", check: (m) => !!m.birthDate },
                { label: "Adresse", check: (m) => !!m.address },
                { label: "Ferdigheter", check: (m) => m.properties && m.properties.length > 0 },
                { label: "Instagram", check: (m) => !!m.instagram },
              ].map((f) => ({ ...f, count: members.filter(f.check).length }));

              const pct = (n, d) => (d === 0 ? "0" : ((n / d) * 100).toFixed(0));
              const sortedNotRegistered = sortList(notRegistered, notRegSort);
              const sortedRegNotUpdated = sortList(registeredNotUpdated, regNotUpdSort);

              return (
                <>
                  <div className="admin-stat-grid">
                    <div className="admin-stat">
                      <p className="admin-stat__value">{total}</p>
                      <p className="admin-stat__label">Totalt</p>
                    </div>
                    <div className="admin-stat">
                      <p className="admin-stat__value">{registeredCount}</p>
                      <p className="admin-stat__label">Har konto</p>
                    </div>
                    <div className="admin-stat">
                      <p className="admin-stat__value">{updatedBySelfCount}</p>
                      <p className="admin-stat__label">Oppdatert selv</p>
                    </div>
                    <div className="admin-stat">
                      <p className="admin-stat__value">{notRegistered.length}</p>
                      <p className="admin-stat__label">Ingen konto</p>
                    </div>
                    <div className="admin-stat">
                      <p className="admin-stat__value">{pct(registeredCount, total)}%</p>
                      <p className="admin-stat__label">Reg. rate</p>
                    </div>
                  </div>

                  <div className="admin-panel">
                    <h3>Aktive medlemmer (status: Medlem)</h3>
                    <div className="admin-progress-row">
                      <span className="admin-progress-row__label">Har konto</span>
                      <div className="admin-progress-bar">
                        <span
                          style={{
                            width: `${pct(activeRegistered, activeMembers.length)}%`,
                          }}
                        />
                      </div>
                      <span className="admin-progress-row__value">
                        {activeRegistered} / {activeMembers.length} (
                        {pct(activeRegistered, activeMembers.length)}%)
                      </span>
                    </div>
                    <div className="admin-progress-row">
                      <span className="admin-progress-row__label">Oppdatert selv</span>
                      <div className="admin-progress-bar">
                        <span
                          style={{
                            width: `${pct(activeUpdatedBySelf, activeMembers.length)}%`,
                          }}
                        />
                      </div>
                      <span className="admin-progress-row__value">
                        {activeUpdatedBySelf} / {activeMembers.length} (
                        {pct(activeUpdatedBySelf, activeMembers.length)}%)
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gap: 16,
                      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    }}
                  >
                    <div className="admin-panel">
                      <h3>Fordeling etter status</h3>
                      {[
                        { label: "Medlem", count: byStatus.medlem },
                        { label: "Alumni", count: byStatus.alumni },
                        { label: "Ekskludert", count: byStatus.ekskludert },
                        ...(byStatus.ukjent > 0
                          ? [{ label: "Ukjent", count: byStatus.ukjent }]
                          : []),
                      ].map((s) => (
                        <div key={s.label} className="admin-progress-row">
                          <span className="admin-progress-row__label">{s.label}</span>
                          <div className="admin-progress-bar">
                            <span style={{ width: `${pct(s.count, total)}%` }} />
                          </div>
                          <span className="admin-progress-row__value">
                            {s.count} ({pct(s.count, total)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="admin-panel">
                      <h3>Profilutfylling</h3>
                      {fieldStats.map((f) => (
                        <div key={f.label} className="admin-progress-row">
                          <span className="admin-progress-row__label">{f.label}</span>
                          <div className="admin-progress-bar">
                            <span style={{ width: `${pct(f.count, total)}%` }} />
                          </div>
                          <span className="admin-progress-row__value">
                            {f.count}/{total} ({pct(f.count, total)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="admin-panel">
                    <h3>Per opptakskull</h3>
                    <div className="admin-table-wrap" style={{ marginTop: 8 }}>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <SortHeader
                              label="Opptak"
                              sortKey="opptak"
                              current={kullSort}
                              onToggle={(k) => toggleSort(setKullSort, kullSort, k)}
                            />
                            <SortHeader
                              label="Totalt"
                              sortKey="total"
                              current={kullSort}
                              onToggle={(k) => toggleSort(setKullSort, kullSort, k)}
                            />
                            <SortHeader
                              label="Konto"
                              sortKey="registered"
                              current={kullSort}
                              onToggle={(k) => toggleSort(setKullSort, kullSort, k)}
                            />
                            <SortHeader
                              label="Oppdatert selv"
                              sortKey="updatedSelf"
                              current={kullSort}
                              onToggle={(k) => toggleSort(setKullSort, kullSort, k)}
                            />
                            <th>Reg. rate</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedKull.map((d) => (
                            <tr key={d.opptak}>
                              <td>{d.opptak}</td>
                              <td>{d.total}</td>
                              <td>{d.registered}</td>
                              <td>{d.updatedSelf}</td>
                              <td>
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 10,
                                    alignItems: "center",
                                  }}
                                >
                                  <div className="admin-progress-bar" style={{ width: 100 }}>
                                    <span style={{ width: `${pct(d.registered, d.total)}%` }} />
                                  </div>
                                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
                                    {pct(d.registered, d.total)}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="admin-panel">
                    <h3>Ingen brukerkonto ({notRegistered.length})</h3>
                    <p
                      style={{
                        fontSize: 12,
                        color: "rgba(255,255,255,0.5)",
                        marginBottom: 14,
                      }}
                    >
                      Disse er i systemet men har ikke opprettet brukerkonto. Klikk
                      kolonnene for å sortere.
                    </p>
                    <div
                      className="admin-table-wrap"
                      style={{ maxHeight: 360, overflowY: "auto" }}
                    >
                      <table className="admin-table">
                        <thead style={{ position: "sticky", top: 0 }}>
                          <tr>
                            <SortHeader
                              label="Navn"
                              sortKey="firstName"
                              current={notRegSort}
                              onToggle={(k) => toggleSort(setNotRegSort, notRegSort, k)}
                            />
                            <SortHeader
                              label="E-post"
                              sortKey="mail"
                              current={notRegSort}
                              onToggle={(k) => toggleSort(setNotRegSort, notRegSort, k)}
                            />
                            <SortHeader
                              label="Opptak"
                              sortKey="admissionDate"
                              current={notRegSort}
                              onToggle={(k) => toggleSort(setNotRegSort, notRegSort, k)}
                            />
                            <SortHeader
                              label="Status"
                              sortKey="status"
                              current={notRegSort}
                              onToggle={(k) => toggleSort(setNotRegSort, notRegSort, k)}
                            />
                          </tr>
                        </thead>
                        <tbody>
                          {sortedNotRegistered.map((m) => (
                            <tr key={m.id}>
                              <td>
                                {m.firstName} {m.lastName}
                              </td>
                              <td>{m.mail || "—"}</td>
                              <td>{m.admissionDate || "—"}</td>
                              <td>{renderStatusPill(m.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {registeredNotUpdated.length > 0 && (
                    <div className="admin-panel">
                      <h3>
                        Har konto, ikke oppdatert selv ({registeredNotUpdated.length})
                      </h3>
                      <p
                        style={{
                          fontSize: 12,
                          color: "rgba(255,255,255,0.5)",
                          marginBottom: 14,
                        }}
                      >
                        Disse har logget inn, men ikke oppdatert profilen sin selv.
                      </p>
                      <div
                        className="admin-table-wrap"
                        style={{ maxHeight: 360, overflowY: "auto" }}
                      >
                        <table className="admin-table">
                          <thead style={{ position: "sticky", top: 0 }}>
                            <tr>
                              <SortHeader
                                label="Navn"
                                sortKey="firstName"
                                current={regNotUpdSort}
                                onToggle={(k) =>
                                  toggleSort(setRegNotUpdSort, regNotUpdSort, k)
                                }
                              />
                              <SortHeader
                                label="E-post"
                                sortKey="mail"
                                current={regNotUpdSort}
                                onToggle={(k) =>
                                  toggleSort(setRegNotUpdSort, regNotUpdSort, k)
                                }
                              />
                              <SortHeader
                                label="Opptak"
                                sortKey="admissionDate"
                                current={regNotUpdSort}
                                onToggle={(k) =>
                                  toggleSort(setRegNotUpdSort, regNotUpdSort, k)
                                }
                              />
                              <SortHeader
                                label="Sist oppdatert"
                                sortKey="updatedAt"
                                current={regNotUpdSort}
                                onToggle={(k) =>
                                  toggleSort(setRegNotUpdSort, regNotUpdSort, k)
                                }
                              />
                              <th>Av</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedRegNotUpdated.map((m) => (
                              <tr key={m.id}>
                                <td>
                                  {m.firstName} {m.lastName}
                                </td>
                                <td>{m.mail || "—"}</td>
                                <td>{m.admissionDate || "—"}</td>
                                <td>
                                  {m.updatedAt
                                    ? new Date(m.updatedAt).toLocaleDateString("nb-NO")
                                    : "Aldri"}
                                </td>
                                <td>{m.updatedBy === "admin" ? "Admin" : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
