import Profile from "@components/Profile";

export default async function ProfileByIdPage({ params }) {
  const { id } = await params;
  return <Profile id={id} />;
}
