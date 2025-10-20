import '@styles/members.css';
import AlumniList from '@components/AlumniList';
import { getAlumniMembers } from '@utils/members';

export const revalidate = 1200; // 20 minutter ISR

const Page = async () => {
  const members = await getAlumniMembers();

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
