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
  const [statusFilter, setStatusFilter] = useState("all");
  const [adminFilter, setAdminFilter] = useState("all");
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [newMember, setNewMember] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });
  const [addingMember, setAddingMember] = useState(false);
  const [addError, setAddError] = useState("");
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

  const filteredMembers = members.filter((member) => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const email = member.mail || member.email || "";
    const searchText = search.toLowerCase();
    const matchesSearch =
      fullName.includes(searchText) || email.toLowerCase().includes(searchText);
    const status = member.status ? member.status.toLowerCase() : "";
    const matchesStatus =
      statusFilter === "all"
        ? ["medlem", "alumni"].includes(status)
        : status === statusFilter;
    const matchesAdmin =
      adminFilter === "all" ||
      (adminFilter === "admin"
        ? member.isAdmin || member.mail === currentUserEmail
        : !member.isAdmin && member.mail !== currentUserEmail);
    return matchesSearch && matchesStatus && matchesAdmin;
  });

  if (loading) return <p>Laster data...</p>;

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
          <option value="all">Medlem &amp; Alumni</option>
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
      <h2 className="text-xl font-semibold mt-8 text-black">Legg til medlem</h2>
      <div className="border rounded-lg p-4 mt-2">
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
      <div className="mt-10 prompt_layout">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="prompt_card shadow-md rounded-lg p-4 flex items-center gap-4 bg-white/70"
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
