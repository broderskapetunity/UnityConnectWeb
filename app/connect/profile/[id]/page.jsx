import Profile from "@components/Profile";


// Gjør Page-komponenten asynkron
export default async function Page({ params }) {
  const { id } = await params; // params.id er nå tilgjengelig etter asynkront kall
  return (
    <Profile id={id} />
  );
}
