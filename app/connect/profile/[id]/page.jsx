import Profile from "@components/connect/Profile";

export default async function ProfileByIdPage({ params }) {
  const { id } = await params;
  return <Profile id={id} />;
}
