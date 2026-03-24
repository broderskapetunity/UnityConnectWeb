import "@styles/members.css";
import AlumniList from "@components/AlumniList";
import { getAlumniMembers } from "@utils/members";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Alumni",
  description:
    "Tidligere medlemmer av Broderskapet Unity ved NMBU – et nettverk av alumni som fortsetter å støtte hverandre etter studietiden.",
  openGraph: {
    title: "Alumni – Broderskapet Unity",
    description: "Se våre tidligere medlemmer og alumni-nettverket.",
  },
};

const Page = async () => {
  let members = [];
  try {
    members = await getAlumniMembers();
  } catch (error) {
    console.error("Feil ved henting av alumni:", error);
  }

  return (
    <section className="members-page">
      <header className="members-header">
        <h1>Alumni</h1>
      </header>
      <AlumniList members={members} />
    </section>
  );
};

export default Page;
