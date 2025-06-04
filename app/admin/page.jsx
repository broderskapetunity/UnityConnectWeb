"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@utils/database";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const AdminPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/sign-in");
        return;
      }
      // fetch members when logged in
      await fetchMembers();
    });
    return () => unsubscribe();
  }, [router]);

  const fetchMembers = async () => {
    try {
      const snapshot = await getDocs(collection(db, "members"));
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMembers(data);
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

  if (loading) return <p>Laster data...</p>;

  return (
    <div className="w-full max-w-screen-2xl mx-auto p-4">
      <h1 className="head_text text-center">Admin Panel</h1>
      <div className="mt-10 prompt_layout">
        {members.map((member) => (
          <div
            key={member.id}
            className="prompt_card bg-white shadow-md rounded-lg p-4 flex flex-col items-center gap-4"
          >
            <p className="font-satoshi font-semibold text-gray-900">
              {member.firstName} {member.lastName}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => router.push(`/edit-profile?id=${member.id}`)}
                className="black_btn"
              >
                Rediger bruker
              </button>
              <button
                onClick={() => toggleAdmin(member.id, !member.isAdmin)}
                className="outline_btn"
              >
                {member.isAdmin ? "Fjern Admin" : "Gjør Admin"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
