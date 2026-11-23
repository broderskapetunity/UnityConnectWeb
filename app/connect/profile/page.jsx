"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@lib/client/useAuth";
import Profile from "@components/connect/Profile";

const ProfilePage = () => {
  const router = useRouter();
  const { user, member, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/connect/sign-in");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="connect-empty">
        <span
          role="status"
          aria-label="Laster inn"
          className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin"
        />
      </div>
    );
  }

  if (!user) return null;

  if (!member) {
    return (
      <p className="connect-empty" style={{ color: "#fca5a5" }}>
        Vi fant ingen medlemsprofil knyttet til e-posten din. Ta kontakt med en admin.
      </p>
    );
  }

  return <Profile id={member.id} />;
};

export default ProfilePage;
