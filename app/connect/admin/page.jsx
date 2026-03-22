"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { auth, db } from "@utils/database";
import { collection, getDocs, updateDoc, doc, query, where } from "firebase/firestore";
import AdminContentEditor from "@components/AdminContentEditor";
import { onAuthStateChanged } from "firebase/auth";

// Parse admission date strings like "2020H" or "2021V" for sorting
function parseAdmissionDate(admissionDate) {
  if (!admissionDate || admissionDate.length < 5) return Infinity;
  const year = parseInt(admissionDate.slice(0, 4));
  const season = admissionDate.slice(4).toUpperCase();
  if (season === "V") return year; // vår (spring)
  if (season === "H") return year + 0.5; // høst (autumn)
  return Infinity;
}

const AdminPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("alle");
  const [adminFilter, setAdminFilter] = useState("all");
  const [currentUserEmail, setCurrentUserEmail] = useState("");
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
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/connect/sign-in");
        return;
      }
      setCurrentUserEmail(user.email);
      // Sjekk admin-tilgang via isAdmin-feltet eller hardkodet e-post
      let isAdmin = user.email === "vetle0202@hotmail.no";
      try {
        const q = query(collection(db, "members"), where("mail", "==", user.email));
        const snap = await getDocs(q);
        if (!snap.empty) {
          isAdmin = snap.docs[0].data().isAdmin === true || isAdmin;
        }
      } catch (err) {
        console.error("Feil ved sjekk av adminstatus:", err);
      }
      if (!isAdmin) {
        router.push("/connect");
        return;
      }
      await fetchMembers();
    });
    return () => unsubscribe();
  }, [router]);

  const fetchMembers = async () => {
    try {
      const snapshot = await getDocs(collection(db, "members"));
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      const sorted = data.sort((a, b) => {
        const dateA = parseAdmissionDate(a.admissionDate);
        const dateB = parseAdmissionDate(b.admissionDate);
        return dateB - dateA;
      });
      setMembers(sorted);
    } catch (err) {
      console.error("Feil ved henting av medlemmer:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdmin = async (memberId, value) => {
    try {
      await updateDoc(doc(db, "members", memberId), { isAdmin: value });
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, isAdmin: value } : m))
      );
    } catch (err) {
      console.error("Feil ved oppdatering av adminstatus:", err);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddingMember(true);
    setAddError("");
    try {
      const res = await fetch("/api/admin/add-member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
    // tolerate common misspellings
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
    const matchesStatus =
      statusFilter === "alle" ? true : status === statusFilter;
    const matchesAdmin =
      adminFilter === "all" ||
      (adminFilter === "admin"
        ? member.isAdmin === true
        : !member.isAdmin);
    return matchesSearch && matchesStatus && matchesAdmin;
  });

  if (loading) return <p>Laster data...</p>;

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/admin/export-members");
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

  return (
    <div className="w-full max-w-screen-2xl mx-auto p-4">
      <h1 className="head_text text-center">Admin Panel</h1>

      {/* Faner */}
      <div className="flex gap-3 mt-6 border-b border-gray-300 pb-0">
        <button
          type="button"
          onClick={() => setActiveTab("medlemmer")}
          className={`px-5 py-2 font-medium text-sm rounded-t-lg transition-colors ${
            activeTab === "medlemmer"
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Medlemmer
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("innhold")}
          className={`px-5 py-2 font-medium text-sm rounded-t-lg transition-colors ${
            activeTab === "innhold"
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Rediger sideinnhold
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("statistikk")}
          className={`px-5 py-2 font-medium text-sm rounded-t-lg transition-colors ${
            activeTab === "statistikk"
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Statistikk
        </button>
      </div>

      {/* Medlemmer-fane */}
      {activeTab === "medlemmer" && (
        <>
          {/* Søk og filtrering */}
          <div className="mt-6 space-y-4">
            <input
              type="text"
              placeholder="Søk på navn, e-post eller opptak..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search_input w-full"
            />
            <div className="flex flex-wrap gap-2">
              {["alle", "medlem", "alumni", "ekskludert"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    statusFilter === s
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {s === "alle" ? "Alle" : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
              <span className="mx-2 border-l border-gray-300" />
              {[
                { value: "all", label: "Alle roller" },
                { value: "admin", label: "Admin" },
                { value: "non-admin", label: "Ikke admin" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAdminFilter(opt.value)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    adminFilter === opt.value
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Handlinger */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="black_btn"
              disabled={exporting}
            >
              {exporting ? "Laster CSV..." : "Hent ut data"}
            </button>
            <button
              type="button"
              onClick={() => setAddOpen((o) => !o)}
              className="outline_btn"
            >
              {addOpen ? "Skjul skjema" : "Legg til medlem"}
            </button>
            <span className="text-sm text-gray-500 ml-auto">
              {filteredMembers.length} av {members.length} medlemmer
            </span>
          </div>

          {/* Legg til medlem */}
          {addOpen && (
            <div className="border rounded-lg p-4 mt-4 bg-white">
              <h3 className="font-semibold text-gray-900 mb-3">Nytt medlem</h3>
              <form
                onSubmit={handleAddMember}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  placeholder="Fornavn"
                  value={newMember.firstName}
                  onChange={(e) =>
                    setNewMember((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  className="search_input"
                  required
                />
                <input
                  type="text"
                  placeholder="Etternavn"
                  value={newMember.lastName}
                  onChange={(e) =>
                    setNewMember((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                  className="search_input"
                  required
                />
                <input
                  type="email"
                  placeholder="E-post"
                  value={newMember.email}
                  onChange={(e) =>
                    setNewMember((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="search_input"
                  required
                />
                <input
                  type="text"
                  placeholder="Opptak (f.eks. 2025H)"
                  value={newMember.admissionDate}
                  onChange={(e) =>
                    setNewMember((prev) => ({
                      ...prev,
                      admissionDate: e.target.value.toUpperCase(),
                    }))
                  }
                  className="search_input"
                  pattern="\d{4}[HV]"
                  maxLength={5}
                  title="Bruk formatet ÅÅÅÅH eller ÅÅÅÅV"
                />
                <button type="submit" className="black_btn" disabled={addingMember}>
                  {addingMember ? "Legger til..." : "Legg til"}
                </button>
              </form>
              {addError && <p className="text-red-500 text-sm mt-2">{addError}</p>}
            </div>
          )}

          {/* Medlemstabell - desktop */}
          <div className="mt-6 hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Navn</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">E-post</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Opptak</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rolle</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Handlinger</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => {
                  const isSelf = member.mail === currentUserEmail;
                  return (
                    <tr
                      key={member.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={member.profilePicture || "/assets/images/logo_black.svg"}
                            alt=""
                            width={36}
                            height={36}
                            className="rounded-full object-cover w-9 h-9 flex-shrink-0"
                          />
                          <span className="font-medium text-gray-900">
                            {member.firstName} {member.lastName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {member.mail || member.email || "–"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            normalizeStatus(member.status) === "medlem"
                              ? "bg-green-100 text-green-800"
                              : normalizeStatus(member.status) === "alumni"
                              ? "bg-blue-100 text-blue-800"
                              : normalizeStatus(member.status) === "ekskludert"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {member.status || "–"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {member.admissionDate || "–"}
                      </td>
                      <td className="py-3 px-4">
                        {member.isAdmin && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Admin
                          </span>
                        )}
                        {member.boardRole && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 ml-1">
                            {member.boardRole}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!isSelf && (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => router.push(`/connect/edit-profile?id=${member.id}`)}
                              className="px-3 py-1.5 text-sm rounded-md bg-black text-white hover:bg-gray-800 transition-colors"
                            >
                              Rediger
                            </button>
                            <button
                              onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                              className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                              {member.isAdmin ? "Fjern Admin" : "Gjør Admin"}
                            </button>
                          </div>
                        )}
                        {isSelf && (
                          <span className="text-xs text-gray-400">Deg</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Medlemskort - mobil */}
          <div className="mt-6 md:hidden space-y-3">
            {filteredMembers.map((member) => {
              const isSelf = member.mail === currentUserEmail;
              return (
                <div
                  key={member.id}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Image
                      src={member.profilePicture || "/assets/images/logo_black.svg"}
                      alt=""
                      width={44}
                      height={44}
                      className="rounded-full object-cover w-11 h-11 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {member.mail || member.email || ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        normalizeStatus(member.status) === "medlem"
                          ? "bg-green-100 text-green-800"
                          : normalizeStatus(member.status) === "alumni"
                          ? "bg-blue-100 text-blue-800"
                          : normalizeStatus(member.status) === "ekskludert"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {member.status || "Ukjent"}
                    </span>
                    {member.admissionDate && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        {member.admissionDate}
                      </span>
                    )}
                    {member.isAdmin && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Admin
                      </span>
                    )}
                    {member.boardRole && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {member.boardRole}
                      </span>
                    )}
                  </div>
                  {!isSelf && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => router.push(`/connect/edit-profile?id=${member.id}`)}
                        className="flex-1 px-3 py-2 text-sm rounded-md bg-black text-white hover:bg-gray-800 transition-colors text-center"
                      >
                        Rediger
                      </button>
                      <button
                        onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                        className="flex-1 px-3 py-2 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors text-center"
                      >
                        {member.isAdmin ? "Fjern Admin" : "Gjør Admin"}
                      </button>
                    </div>
                  )}
                  {isSelf && (
                    <p className="text-xs text-gray-400 text-center">Din bruker</p>
                  )}
                </div>
              );
            })}
          </div>

          {filteredMembers.length === 0 && (
            <p className="text-center text-gray-500 mt-10">
              Ingen medlemmer matcher søket.
            </p>
          )}
        </>
      )}

      {/* Innhold-fane */}
      {activeTab === "innhold" && (
        <div className="mt-6">
          <AdminContentEditor />
        </div>
      )}

      {/* Statistikk-fane */}
      {activeTab === "statistikk" && (
        <div className="mt-6 space-y-6">
          {(() => {
            const total = members.length;
            const byStatus = {
              medlem: members.filter((m) => normalizeStatus(m.status) === "medlem").length,
              alumni: members.filter((m) => normalizeStatus(m.status) === "alumni").length,
              ekskludert: members.filter((m) => normalizeStatus(m.status) === "ekskludert").length,
            };
            byStatus.ukjent = total - byStatus.medlem - byStatus.alumni - byStatus.ekskludert;

            // Registered = har opprettet bruker på siden
            const hasRegistered = (m) => !!m.registeredAt;
            // Updated = har registrert seg OG oppdatert profilen sin
            const hasUpdated = (m) => !!m.registeredAt && !!m.updatedAt;

            const registeredMembers = members.filter(hasRegistered);
            const registeredCount = registeredMembers.length;
            const updatedMembers = members.filter(hasUpdated);
            const notRegisteredMembers = members.filter((m) => !hasRegistered(m));
            const registeredNotUpdated = members.filter((m) => hasRegistered(m) && !hasUpdated(m));
            const updatedCount = updatedMembers.length;

            // Only active members (not alumni/excluded)
            const activeMembers = members.filter((m) => normalizeStatus(m.status) === "medlem");
            const activeRegistered = activeMembers.filter(hasRegistered).length;
            const activeUpdated = activeMembers.filter(hasUpdated).length;

            // By admission year
            const byAdmission = {};
            members.forEach((m) => {
              const key = m.admissionDate || "Ukjent";
              if (!byAdmission[key]) byAdmission[key] = { total: 0, registered: 0, updated: 0 };
              byAdmission[key].total++;
              if (hasRegistered(m)) byAdmission[key].registered++;
              if (hasUpdated(m)) byAdmission[key].updated++;
            });
            const admissionKeys = Object.keys(byAdmission).sort((a, b) => {
              if (a === "Ukjent") return 1;
              if (b === "Ukjent") return -1;
              return b.localeCompare(a);
            });

            // Field completion stats
            const fieldStats = [
              { label: "Profilbilde", check: (m) => !!m.profilePicture },
              { label: "Telefonnummer", check: (m) => !!m.number },
              { label: "LinkedIn", check: (m) => !!m.linkedIn },
              { label: "Studie", check: (m) => !!m.study },
              { label: "Fødselsdato", check: (m) => !!m.birthDate },
              { label: "Adresse", check: (m) => !!m.address },
              { label: "Ferdigheter", check: (m) => m.properties && m.properties.length > 0 },
              { label: "Instagram", check: (m) => !!m.instagram },
            ].map((f) => ({
              ...f,
              count: members.filter(f.check).length,
            }));

            const pct = (n, d) => (d === 0 ? "0" : ((n / d) * 100).toFixed(0));

            return (
              <>
                {/* Oversiktskort */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="bg-white rounded-lg border p-4 text-center">
                    <p className="text-3xl font-bold text-gray-900">{total}</p>
                    <p className="text-sm text-gray-500 mt-1">Totalt i systemet</p>
                  </div>
                  <div className="bg-white rounded-lg border p-4 text-center">
                    <p className="text-3xl font-bold text-blue-600">{registeredCount}</p>
                    <p className="text-sm text-gray-500 mt-1">Opprettet bruker</p>
                  </div>
                  <div className="bg-white rounded-lg border p-4 text-center">
                    <p className="text-3xl font-bold text-green-600">{updatedCount}</p>
                    <p className="text-sm text-gray-500 mt-1">Oppdatert profil</p>
                  </div>
                  <div className="bg-white rounded-lg border p-4 text-center">
                    <p className="text-3xl font-bold text-orange-500">{total - registeredCount}</p>
                    <p className="text-sm text-gray-500 mt-1">Ikke registrert</p>
                  </div>
                  <div className="bg-white rounded-lg border p-4 text-center">
                    <p className="text-3xl font-bold text-purple-600">{pct(registeredCount, total)}%</p>
                    <p className="text-sm text-gray-500 mt-1">Registreringsrate</p>
                  </div>
                </div>

                {/* Aktive medlemmer */}
                <div className="bg-white rounded-lg border p-5">
                  <h3 className="font-semibold text-gray-900 mb-3">Aktive medlemmer (status: Medlem)</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600 w-36">Registrert bruker</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                        <div
                          className="bg-blue-500 h-full rounded-full transition-all"
                          style={{ width: `${pct(activeRegistered, activeMembers.length)}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                        {activeRegistered} / {activeMembers.length} ({pct(activeRegistered, activeMembers.length)}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600 w-36">Oppdatert profil</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                        <div
                          className="bg-green-500 h-full rounded-full transition-all"
                          style={{ width: `${pct(activeUpdated, activeMembers.length)}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                        {activeUpdated} / {activeMembers.length} ({pct(activeUpdated, activeMembers.length)}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status-fordeling */}
                <div className="bg-white rounded-lg border p-5">
                  <h3 className="font-semibold text-gray-900 mb-3">Fordeling etter status</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm text-gray-700">Medlem: {byStatus.medlem}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-sm text-gray-700">Alumni: {byStatus.alumni}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm text-gray-700">Ekskludert: {byStatus.ekskludert}</span>
                    </div>
                    {byStatus.ukjent > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-gray-400" />
                        <span className="text-sm text-gray-700">Ukjent: {byStatus.ukjent}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Feltutfylling */}
                <div className="bg-white rounded-lg border p-5">
                  <h3 className="font-semibold text-gray-900 mb-3">Profilutfylling</h3>
                  <div className="space-y-2">
                    {fieldStats.map((f) => (
                      <div key={f.label} className="flex items-center gap-3">
                        <span className="text-sm text-gray-600 w-32">{f.label}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-blue-500 h-full rounded-full"
                            style={{ width: `${pct(f.count, total)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 w-20 text-right">
                          {f.count}/{total} ({pct(f.count, total)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Per opptaksår */}
                <div className="bg-white rounded-lg border p-5">
                  <h3 className="font-semibold text-gray-900 mb-3">Per opptakskull</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Opptak</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Totalt</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Registrert</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Oppdatert</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Reg. rate</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase w-48"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {admissionKeys.map((key) => {
                          const d = byAdmission[key];
                          return (
                            <tr key={key} className="border-b border-gray-100">
                              <td className="py-2 px-3 text-sm font-medium text-gray-900">{key}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">{d.total}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">{d.registered}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">{d.updated}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">{pct(d.registered, d.total)}%</td>
                              <td className="py-2 px-3">
                                <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                                  <div
                                    className="bg-blue-500 h-full rounded-full"
                                    style={{ width: `${pct(d.registered, d.total)}%` }}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Medlemmer som ikke har registrert seg */}
                <div className="bg-white rounded-lg border p-5">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Ikke registrert bruker ({notRegisteredMembers.length})
                  </h3>
                  <p className="text-sm text-gray-500 mb-3">
                    Disse medlemmene har ikke opprettet en brukerkonto på nettsiden enda.
                  </p>
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 bg-white">
                        <tr className="border-b border-gray-200">
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Navn</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">E-post</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Opptak</th>
                          <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {notRegisteredMembers.map((m) => (
                          <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-2 px-3 text-sm text-gray-900">
                              {m.firstName} {m.lastName}
                            </td>
                            <td className="py-2 px-3 text-sm text-gray-600">{m.mail || m.email || "–"}</td>
                            <td className="py-2 px-3 text-sm text-gray-600">{m.admissionDate || "–"}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                                  normalizeStatus(m.status) === "medlem"
                                    ? "bg-green-100 text-green-800"
                                    : normalizeStatus(m.status) === "alumni"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {m.status || "–"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Registrert men ikke oppdatert */}
                {registeredNotUpdated.length > 0 && (
                  <div className="bg-white rounded-lg border p-5">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Registrert, men ikke oppdatert profil ({registeredNotUpdated.length})
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">
                      Disse har opprettet bruker, men har ikke oppdatert profilen sin enda.
                    </p>
                    <div className="max-h-96 overflow-y-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-white">
                          <tr className="border-b border-gray-200">
                            <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Navn</th>
                            <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">E-post</th>
                            <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Opptak</th>
                            <th className="py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Registrert</th>
                          </tr>
                        </thead>
                        <tbody>
                          {registeredNotUpdated.map((m) => (
                            <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-2 px-3 text-sm text-gray-900">
                                {m.firstName} {m.lastName}
                              </td>
                              <td className="py-2 px-3 text-sm text-gray-600">{m.mail || m.email || "–"}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">{m.admissionDate || "–"}</td>
                              <td className="py-2 px-3 text-sm text-gray-600">
                                {m.registeredAt ? new Date(m.registeredAt).toLocaleDateString("nb-NO") : "–"}
                              </td>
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
