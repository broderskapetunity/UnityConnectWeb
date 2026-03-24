import "@styles/infovors.css";
import { getAdminDb } from "@utils/firebaseAdmin";

export const dynamic = 'force-dynamic';

async function getInfovorsContent() {
  try {
    const adminDb = getAdminDb();
    const docSnap = await adminDb.collection("siteContent").doc("infovors").get();
    if (docSnap.exists) {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Feil ved henting av infovors-innhold:", error);
  }
  return {
    title: "Broderskapet Unity inviterer til infovors",
    description:
      "Har du lyst til å lære mer om foreningslivet eller ønsker du en helt uforpliktende kveld med en av Ås mest ettertraktede foreninger?",
    details:
      "Høstsemesteret 2025 inviterer vi til infovors 5. September i Herumveien 25B kl 18:00. Ta med en venn eller flere, så møter vi deg ved døren.",
  };
}

const InfovorsPage = async () => {
  const content = await getInfovorsContent();

  return (
    <div className="infovors-page">
      <div className="infovors-content">
        <h1>{content.title}</h1>
        <p>{content.description}</p>
        <p>{content.details}</p>
        <p>FOR MER INFO ANGÅENDE SØKNAD:</p>
        <a className="info-button" href="/soknad">
          KLIKK HER
        </a>
      </div>
    </div>
  );
};

export default InfovorsPage;
