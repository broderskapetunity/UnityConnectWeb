"use client";
import { useState, useEffect } from "react";

const DEFAULTS = {
  infovors: {
    title: "Broderskapet Unity inviterer til infovors",
    description:
      "Har du lyst til å lære mer om foreningslivet eller ønsker du en helt uforpliktende kveld med en av Ås mest ettertraktede foreninger?",
    details:
      "Høstsemesteret 2025 inviterer vi til infovors 5. September i Herumveien 25B kl 18:00. Ta med en venn eller flere, så møter vi deg ved døren.",
  },
  soknad: {
    semester: "HØSTOPPTAK 2025",
    deadline: "Søndag 07.09.25 kl 23:59",
    introText:
      "Broderskapet Unity vil gi deg muligheten til å oppleve, lære og ta del i ting du ellers aldri ville fått muligheten til – i form av kursing og foredrag, erfaringer og utenlandsturer. Gjennom dine år i Broderskapet Unity vil du vokse både personlig og faglig. Vi bringer deg ut av komfortsonen, og sammen oppnår vi bedre resultater. Hver høst arrangerer vi uforpliktende kvelder slik at vi får muligheten til å bli kjent med akkurat deg.",
    aboutText:
      "Broderskapet Unity er studentforeningen for deg som vil oppleve den ultimate studietilværelsen. Gjennom våre tre grunnpilarer – samhold, akademia og veldedighet – kan vi garantere at dine år ved Norges miljø- og biovitenskapelige universitet ikke bare blir et minne for livet, men også at du blir bedre rustet for tiden etter studiet. Som medlem vil du knytte nære relasjoner til arbeidslivet og være en del av et fantastisk felleskap som gjør mye gøy sammen.",
    opptakInfo:
      "Broderskapet Unity har opptak én gang i året, ved oppstart av høstsemesteret. Følg oss på Instagram for mer informasjon.",
  },
  frontpage: {
    heroSubtitle: "Samhold • Akademia • Veldedighet",
  },
  "om-oss": {
    historieText:
      'Året er 2005 og 1.kull av Universitet for miljø– og biovitenskap står spent avventende på Pentagonplenen for å ta i mot de sagnomsuste studentforeningene ved daværende UMB. En etter en gjør de sin inntreden ved sang, høylytte skåler og iført de merkeligste plagg. De representerer en kultur som har utviklet seg i løpet av høgskolens 110 år. Skolens nye universitetsstatus i 2005 tiltrakk seg derimot en helt ny søkerskare.\n\nForeningens "founding fathers" var blant denne søkerskaren og skjebnebestemt var de alle plassert i Casinoblokken på Pentagon. Felles for disse var at ingen av de eksisterende foreningene appellerte til dem, men de var fast bestemt på at de skulle være en del av foreningslivet. Dermed var valget enkelt, de skulle starte noe eget.\n\nEn solrik septemberdag bestemte Henrik Aasgaard, Martin Martinsen, Ole Kristian Jonsrud og Henrik Schwabe seg for å utvikle grunnkonseptet av en studentforening som skulle representere kontrasten av det tradisjonelle foreningslivet på Ås. For å videreutvikle konseptet samlet vi de ytterlige 6 medstudenter, sammen utgjorde de the Founding Fathers av en forening som om få år skulle dominere foreningsbildet ved NMBU.\n\nGrunnleggerne bestemte at foreningen skulle rette fokuset mot å øke foreningens samt NMBU-studentenes sosiale utbytte. De bestemte seg derfor for å forfølge en 2-delt visjon:\n\n1. Bli en av de ledende foreningene ved NMBU.\n2. Bygge et nettverk vi kan dra nytte av etter studietiden, samt at det sterke samholdet som foreningsmedlemmene bygger opp i løpet av studietiden skulle gagne nåværende og tidligere medlemmer gjennom gjensidig og kontinuerlig samarbeid.\n\nVåre tre grunnpilarer ble et faktum: Samhold, akademia og veldedighet.',
    resultatText:
      "Gevinsten av det arbeidet som har blitt lagt ned og resultatene som er oppnådd gjennom Unity har bidratt til at vi har fått bedre faglige resultater. Samtidig er det utrolig gledelig å se hvordan samholdet har hjulpet mange av våre foreningsmedlemmer til å nå gode jobber i næringslivet etter endt studie. I dag representerer vi flere globale selskaper og organisasjoner som er på toppen av ønskelisten til Norges studenter.\n\nSamholdet mellom tidligere medlemmer (Alumni) gir oss en unik mulighet til å dra nytte av deres erfaringer. Resultatet er at vi blir bedre forberedt på å møte morgendagens utfordringer når vi skal ta en fot utenfor komfortsonen på Ås og inn i realiteten, noe enhver student venter etter endt utdannelse.\n\nDet som gjør oss unike er samholdets synergier av å bygge hverandre opp. Ønsket om å bli bedre på de fagområdene som driver det spesifikke foreningsmedlemmet er essensielt. Hvorvidt det er å bli bedre forberedt på å drive sin gård, starte sin egen virksomhet, eller klatre karrierestigen i næringslivet er irrelevant. Vi mener det er samholdets styrke som er den viktigste driveren for at medlemmene våre ønsker å lykkes med sin lidenskap, og byggesteinen for nettopp det er at kjemien klaffer i gruppa.\n\nI årene som har gått har Broderskapet Unity hatt en stor tilstedeværelse i agrarmetropolen, gjennom UKA barer, revyer, motivasjonsforedrag og andre innslag. Broderskapet Unity har blant annet hatt revyer som, «300», «Glorious Basterds», «Paradise Unity» og «Jubileumsrevy: ALLE HATER UNITY». Samtidig er det lagt ned enorme arbeidsmengder for å gi deltakerne på UKA i Ås en fullverdig utestedsopplevelse med barer som «Sensation White», «The Bank», «Børsen» og «The Jungle». Foreningen arrangerer hvert år en utenlandsreise på høsten og en hyttetur til Filejell i vårsemesteret. I tillegg er vi utrolig stolte over vårt samarbeidsprosjekt med Feminin & Fornem, United Aid som er en veldedighetsorganisasjon stiftet i 2011.",
  },
  veldedighet: {
    mainText:
      "UnitedAid er en veldedig organisasjon drevet av studentforeningene Feminin & Fornem og Broderskapet Unity ved NMBU. Hvert år samler vi inn over 130 000 kroner gjennom engasjerende tiltak som julelotteri, aksjonsløp, Kultur-X-plosjonen og panteinnsamlinger.\n\nMålet med UnitedAid er å skape engasjement blant studenter for global rettferdighet og solidaritet. Vi ønsker å vise at små bidrag fra mange kan utgjøre en stor forskjell – og at studentmiljøet i Ås har kraften til å redde liv.\n\nGjennom året arrangerer vi en rekke innsamlingsaktiviteter der alle inntekter går uavkortet til veldedige formål. Arrangementene er åpne for både studenter og lokalsamfunn, og kombinerer sosialt fellesskap med meningsfull innsats.",
    partnerText:
      "Fra og med våren 2025 samarbeider UnitedAid med den uavhengige stiftelsen Gi Effektivt, etter vedtak på generalforsamlingen i april 2025. Gi Effektivt jobber for å gjøre veldedighet mer treffsikker og virkningsfull – ved å identifisere og støtte prosjekter med dokumentert høy effekt.\n\nDette innebærer at hver krone som samles inn via UnitedAid går til tiltak som er grundig evaluert, transparente og anerkjent som blant de mest kostnadseffektive i verden.\n\nVed å samarbeide med Gi Effektivt kan vi med trygghet si at pengene faktisk redder og forbedrer liv – på best mulig måte.",
  },
};

const PAGES = [
  {
    key: "infovors",
    label: "Infovors",
    fields: [
      { name: "title", label: "Tittel", type: "text" },
      { name: "description", label: "Beskrivelse", type: "textarea" },
      { name: "details", label: "Detaljer (dato, sted, klokkeslett)", type: "textarea" },
    ],
  },
  {
    key: "soknad",
    label: "Søknad",
    fields: [
      { name: "semester", label: "Semester (f.eks. HØSTOPPTAK 2025)", type: "text" },
      { name: "deadline", label: "Søknadsfrist", type: "text" },
      { name: "introText", label: "Introduksjonstekst", type: "textarea" },
      { name: "aboutText", label: "Om foreningen", type: "textarea" },
      { name: "opptakInfo", label: "Opptaksinformasjon", type: "textarea" },
    ],
  },
  {
    key: "om-oss",
    label: "Om oss",
    fields: [
      { name: "historieText", label: "Vår historie", type: "textarea" },
      { name: "resultatText", label: "Resultatet", type: "textarea" },
    ],
  },
  {
    key: "veldedighet",
    label: "Veldedighet",
    fields: [
      { name: "mainText", label: "Hovedtekst (UnitedAid)", type: "textarea" },
      { name: "partnerText", label: "Samarbeidspartner (Gi Effektivt)", type: "textarea" },
    ],
  },
  {
    key: "frontpage",
    label: "Forsiden",
    fields: [{ name: "heroSubtitle", label: "Hero undertekst", type: "text" }],
  },
];

const AdminContentEditor = () => {
  const [activePage, setActivePage] = useState("infovors");
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setMessage("");
      try {
        const res = await fetch(`/api/admin/site-content?page=${activePage}`);
        const json = await res.json();
        const defaults = DEFAULTS[activePage] || {};
        const saved = json.data || {};
        const merged = { ...defaults };
        for (const key of Object.keys(defaults)) {
          if (saved[key] !== undefined && saved[key] !== "") {
            merged[key] = saved[key];
          }
        }
        for (const key of Object.keys(saved)) {
          if (!(key in merged) && key !== "updatedAt") {
            merged[key] = saved[key];
          }
        }
        setFormData(merged);
      } catch {
        setFormData(DEFAULTS[activePage] || {});
        setMessage("Kunne ikke hente innhold. Viser standardverdier.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [activePage]);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: activePage, ...formData }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Feil ved lagring");
      }
      setMessage("Innholdet er lagret. Endringer vises innen 5 minutter.");
      setMessageType("success");
    } catch (err) {
      setMessage(`Feil: ${err.message}`);
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const currentPage = PAGES.find((p) => p.key === activePage);

  return (
    <div>
      <div
        style={{
          marginBottom: 18,
          padding: 14,
          background: "rgba(74, 125, 198, 0.06)",
          border: "1px solid rgba(169, 196, 242, 0.18)",
          borderRadius: 12,
          color: "rgba(214, 228, 255, 0.85)",
          fontSize: 13,
          lineHeight: 1.6,
        }}
      >
        Endre teksten som vises på de offentlige sidene. Endringene blir synlige
        innen 5 minutter.
      </div>

      <div className="admin-chip-row" style={{ marginBottom: 18 }}>
        {PAGES.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setActivePage(p.key)}
            className={`admin-chip ${activePage === p.key ? "active" : ""}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="connect-empty">
          <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="admin-panel">
          <h3>{currentPage.label}</h3>
          {currentPage.fields.map((field) => (
            <div key={field.name} className="edit-field">
              <label htmlFor={`cf-${field.name}`}>{field.label}</label>
              {field.type === "textarea" ? (
                <textarea
                  id={`cf-${field.name}`}
                  value={formData[field.name] || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  className="edit-input"
                  rows={7}
                  style={{ minHeight: 140, fontFamily: "inherit", lineHeight: 1.6 }}
                />
              ) : (
                <input
                  id={`cf-${field.name}`}
                  type="text"
                  value={formData[field.name] || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  className="edit-input"
                />
              )}
            </div>
          ))}
          <div className="edit-actions">
            <button
              type="button"
              onClick={handleSave}
              className="btn-primary"
              disabled={saving}
            >
              {saving ? "Lagrer..." : "Lagre endringer"}
            </button>
          </div>
          {message && (
            <p
              className={`admin-callout ${messageType === "error" ? "" : "success"}`}
              style={{ marginTop: 14 }}
            >
              {message}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminContentEditor;
