"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { auth, db } from "@utils/database";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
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
  });
  const [addingMember, setAddingMember] = useState(false);
  const [addError, setAddError] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/connect/sign-in");
        return;
      }
      setCurrentUserEmail(user.email);
      // fetch members when logged in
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
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Kunne ikke legge til medlem");
      }
      setNewMember({ firstName: "", lastName: "", email: "" });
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
    const email = member.mail || member.email || "";
    const searchText = search.toLowerCase();
    const matchesSearch =
      fullName.includes(searchText) || email.toLowerCase().includes(searchText);
    const status = normalizeStatus(member.status);
    const matchesStatus =
      statusFilter === "alle" ? true : status === statusFilter;
    const matchesAdmin =
      adminFilter === "all" ||
      (adminFilter === "admin"
        ? member.isAdmin || member.mail === currentUserEmail
        : !member.isAdmin && member.mail !== currentUserEmail);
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
      <div className="flex flex-col md:flex-row gap-4 mt-6">
        <input
          type="text"
          placeholder="Søk navn"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search_input"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="search_input"
        >
          <option value="alle">Alle</option>
          <option value="medlem">medlem</option>
          <option value="alumni">Alumni</option>
          <option value="ekskludert">Ekskludert</option>
        </select>
        <select
          value={adminFilter}
          onChange={(e) => setAdminFilter(e.target.value)}
          className="search_input"
        >
          <option value="all">Alle</option>
          <option value="admin">Admin</option>
          <option value="non-admin">Ikke admin</option>
        </select>
      </div>
      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleExport}
          className="black_btn sm:w-auto"
          disabled={exporting}
        >
          {exporting ? "Laster CSV..." : "Hent ut data"}
        </button>
      </div>
      <h2 className="text-xl font-semibold mt-8 text-black">Legg til medlem</h2>
      <button
        type="button"
        className="w-full mt-2 border-t border-gray-300 text-left py-3 pl-1 flex items-center"
        onClick={() => setAddOpen((o) => !o)}
        aria-expanded={addOpen}
        aria-controls="add-member-panel"
        title={addOpen ? "Skjul skjema" : "Åpne skjema"}
      >
        <svg
          className={`h-7 w-7 text-black transition-transform ${addOpen ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {addOpen && (
        <div id="add-member-panel" className="border rounded-lg p-4 mt-2">
          <form
            onSubmit={handleAddMember}
            className="flex flex-col md:flex-row gap-4"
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
            <button type="submit" className="black_btn" disabled={addingMember}>
              {addingMember ? "Legger til..." : "Legg til medlem"}
            </button>
            {addError && <p className="text-red-500 mt-2">{addError}</p>}
          </form>
        </div>
      )}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="prompt_card h-28 shadow-md rounded-lg p-4 flex items-center gap-4 bg-white/70 w-full"
          >
            <Image
              src={member.profilePicture || "/assets/images/logo_black.svg"}
              alt="profilbilde"
              width={35}
              height={35}
              className="rounded-full object-contain image_profile_card"
            />
            <p className="font-satoshi font-semibold text-gray-900 flex-1">
              {member.firstName} {member.lastName}
            </p>
            <div className="flex gap-2">
              {member.mail !== currentUserEmail && (
                <button
                  onClick={() => router.push(`/connect/edit-profile?id=${member.id}`)}
                  className="black_btn"
                >
                  Rediger bruker
                </button>
              )}
              {member.mail !== currentUserEmail && (
                <button
                  onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                  className="outline_btn"
                >
                  {member.isAdmin ? "Fjern Admin" : "Gjør Admin"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
