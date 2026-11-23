"use client";
import { authFetch } from "@utils/useAuth";
import { useState, useEffect, useRef } from "react";

const DEFAULTS = {
  infovors: {
    title: "Broderskapet Unity inviterer til infovors",
    description:
      "Har du lyst til å lære mer om foreningslivet, eller ønsker du en helt uforpliktende kveld med en av Ås' mest ettertraktede foreninger?",
    details:
      "Høsten 2025 inviterer vi til infovors 5. september kl. 18.00 i Herumveien 25B. Ta med en venn eller flere, så møter vi deg ved døren.",
  },
  soknad: {
    semester: "Høstopptak 2025",
    deadline: "søndag 7. september 2025 kl. 23.59",
    introText:
      "I Broderskapet Unity får du muligheter du ellers ikke ville fått – kurs, foredrag, utenlandsturer og erfaringer du tar med deg videre. Gjennom årene i foreningen vokser du både personlig og faglig. Vi utfordrer hverandre – og presterer bedre sammen enn hver for oss. Hver høst arrangerer vi uforpliktende kvelder der vi kan bli kjent med deg – og du med oss.",
    aboutText:
      "Broderskapet Unity er foreningen for deg som vil få mest mulig ut av studietiden. Med samhold, akademia og veldedighet i bunn sørger vi for at årene dine ved NMBU ikke bare blir minner for livet, men også at du står bedre rustet for tiden etterpå. Som medlem knytter du kontakter i arbeidslivet og blir en del av et fellesskap som gjør mye gøy sammen.",
    opptakInfo:
      "Vi har opptak én gang i året, ved starten av høstsemesteret. Følg oss på Instagram for oppdatert informasjon.",
  },
  frontpage: {
    heroSubtitle: "Samhold · Akademia · Veldedighet",
    heroImage: "",
    heroImagePath: "",
  },
  "om-oss": {
    historieText:
      'Året er 2005, og det første kullet ved Universitetet for miljø- og biovitenskap står spent på Pentagonplenen for å ta imot de sagnomsuste studentforeningene ved daværende UMB. Én etter én gjør de sin inntreden med sang, høylytte skåler og de merkeligste plagg – bærere av en kultur utviklet gjennom høgskolens 110 år. Den nye universitetsstatusen trakk derimot til seg en helt ny type søkere.\n\nBlant dem var foreningens «Founding Fathers» – som skjebnen ville ha det, alle plassert i Casinoblokken på Pentagon. Ingen av de eksisterende foreningene appellerte til dem, men de var fast bestemt på å ta del i foreningslivet. Valget ble derfor enkelt: De skulle starte noe eget.\n\nEn solrik septemberdag bestemte Henrik Aasgaard, Martin Martinsen, Ole Kristian Jonsrud og Henrik Schwabe seg for å skape en studentforening som skulle stå i kontrast til det tradisjonelle foreningslivet på Ås. De samlet med seg ytterligere seks medstudenter, og sammen utgjorde de grunnleggerne av en forening som i løpet av få år skulle dominere foreningsbildet ved NMBU.\n\nGrunnleggerne ville at foreningen skulle øke det sosiale utbyttet – både for medlemmene og for studentene ved NMBU. Derfor satte de seg en todelt visjon:\n\n1. Bli en av de ledende foreningene ved NMBU.\n2. Bygge et nettverk som varer forbi studietiden – der samholdet som skapes i studieårene fortsetter å gagne både nåværende og tidligere medlemmer.\n\nSlik ble de tre grunnpilarene våre til: samhold, akademia og veldedighet.',
    resultatText:
      "Arbeidet som legges ned i Unity gir resultater – ikke minst faglig. Samtidig er det gledelig å se hvordan samholdet har hjulpet mange av medlemmene våre til gode jobber i næringslivet etter studiene. I dag finner du tidligere medlemmer i flere av de globale selskapene og organisasjonene som står øverst på ønskelisten til norske studenter.\n\nKontakten med tidligere medlemmer – alumni – gir oss muligheten til å dra nytte av erfaringene deres. Det gjør oss bedre forberedt på det som venter den dagen vi forlater studietilværelsen på Ås og skal ut i arbeidslivet.\n\nDet som gjør oss unike, er at vi bygger hverandre opp. Hvert medlem har sitt eget driv – om målet er å drive gård, starte egen virksomhet eller klatre i næringslivet, spiller ingen rolle. Vi tror det sterke samholdet er den viktigste grunnen til at medlemmene våre lykkes med det de brenner for – og grunnlaget for det er at kjemien i gruppa stemmer.\n\nGjennom årene har Broderskapet Unity satt sitt preg på agrarmetropolen – med UKA-barer, revyer, motivasjonsforedrag og andre innslag. Vi har blant annet satt opp revyene «300», «Glorious Basterds», «Paradise Unity» og «Jubileumsrevy: ALLE HATER UNITY», og lagt ned enorme mengder arbeid i å gi deltakerne på UKA i Ås en fullverdig utestedsopplevelse med barer som «Sensation White», «The Bank», «Børsen» og «The Jungle». Hvert år arrangerer foreningen utenlandstur om høsten og hyttetur til Filefjell i vårsemesteret. I tillegg er vi stolte av United Aid – veldedighetsorganisasjonen vi stiftet i 2011 sammen med Feminin & Fornem.",
  },
  veldedighet: {
    mainText:
      "United Aid er en veldedig organisasjon drevet av studentforeningene Feminin & Fornem og Broderskapet Unity ved NMBU. Hvert år samler vi inn over 130 000 kroner gjennom tiltak som julelotteri, aksjonsløp, Kultur-X-plosjonen og panteinnsamlinger.\n\nMed United Aid vil vi engasjere studenter for global rettferdighet og solidaritet. Vi vil vise at mange små bidrag utgjør en stor forskjell – og at studentmiljøet i Ås faktisk kan redde liv.\n\nGjennom året arrangerer vi en rekke innsamlingsaktiviteter der alle inntekter går uavkortet til veldedige formål. Arrangementene er åpne for alle – både studenter og folk i Ås – og er like mye sosiale samlinger som innsamlinger.",
    partnerText:
      "Siden våren 2025 har United Aid samarbeidet med den uavhengige stiftelsen Gi Effektivt, etter vedtak på generalforsamlingen i april 2025. Gi Effektivt jobber for at veldedighet skal virke best mulig, og støtter prosjekter med dokumentert høy effekt.\n\nDet betyr at hver krone vi samler inn går til tiltak som er grundig evaluert og regnes blant de mest kostnadseffektive i verden.\n\nDerfor kan vi trygt si at pengene faktisk redder og forbedrer liv.",
  },
};

const bgField = {
  name: "bgImage",
  label: "Bakgrunnsbilde",
  type: "image",
  preset: "hero",
  pathField: "bgImagePath",
  help: "Vises som bakgrunn på siden. Anbefalt 2400×1600 eller større. Maks 8 MB.",
};

const PAGES = [
  {
    key: "frontpage",
    label: "Forsiden",
    fields: [
      {
        name: "heroImage",
        label: "Bakgrunnsbilde (hero)",
        type: "image",
        preset: "hero",
        pathField: "heroImagePath",
        help: "Vises bak hovedteksten på forsiden. Anbefalt 2400×1600 eller større. Maks 8 MB.",
      },
      { name: "heroSubtitle", label: "Hero undertekst", type: "text" },
    ],
  },
  {
    key: "om-oss",
    label: "Om oss",
    fields: [
      bgField,
      { name: "historieText", label: "Vår historie", type: "textarea" },
      { name: "resultatText", label: "Hvor vi står i dag", type: "textarea" },
    ],
  },
  {
    key: "veldedighet",
    label: "Veldedighet",
    fields: [
      bgField,
      { name: "mainText", label: "Hovedtekst (United Aid)", type: "textarea" },
      { name: "partnerText", label: "Samarbeidspartner (Gi Effektivt)", type: "textarea" },
    ],
  },
  {
    key: "infovors",
    label: "Infovors",
    fields: [
      bgField,
      { name: "title", label: "Tittel", type: "text" },
      { name: "description", label: "Beskrivelse", type: "textarea" },
      { name: "details", label: "Detaljer (dato, sted, klokkeslett)", type: "textarea" },
    ],
  },
  {
    key: "soknad",
    label: "Søknad",
    fields: [
      bgField,
      { name: "semester", label: "Semester (f.eks. Høstopptak 2025)", type: "text" },
      { name: "deadline", label: "Søknadsfrist", type: "text" },
      { name: "introText", label: "Introduksjonstekst", type: "textarea" },
      { name: "aboutText", label: "Om foreningen", type: "textarea" },
      { name: "opptakInfo", label: "Opptaksinformasjon", type: "textarea" },
    ],
  },
];

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const ImageField = ({ field, value, previousPath, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragCounter = useRef(0);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Filen må være et bilde.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Bildet er for stort. Maks 8 MB.");
      return;
    }

    setUploading(true);
    try {
      // Komprimer på klientsiden hvis bildet er stort, så vi ikke smeller mot
      // serverless-grensen på Vercel (~4.5 MB).
      const dataUrl = await readAndMaybeResize(file);

      const resp = await authFetch("/api/admin/upload-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dataUrl,
          filename: file.name,
          preset: field.preset || "default",
          previousPath: previousPath || null,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || "Opplasting feilet.");
      }
      onChange({ url: json.url, path: json.path });
    } catch (err) {
      console.error(err);
      setError(err.message || "Opplasting feilet.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploading) return;
    dragCounter.current += 1;
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      setIsDraggingOver(true);
    }
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDraggingOver(false);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDraggingOver(false);
    if (uploading) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const previewSrc = value || "";

  return (
    <div>
      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          borderRadius: 14,
          overflow: "hidden",
          border: isDraggingOver
            ? "2px dashed rgba(169, 196, 242, 0.85)"
            : "1px dashed rgba(255, 255, 255, 0.18)",
          marginBottom: 12,
          background: "#000",
          cursor: uploading ? "wait" : "pointer",
          transition: "border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease",
          transform: isDraggingOver ? "scale(1.005)" : "scale(1)",
          boxShadow: isDraggingOver
            ? "0 0 0 6px rgba(74, 125, 198, 0.18), 0 25px 50px -15px rgba(0,0,0,0.55)"
            : "0 10px 30px -15px rgba(0,0,0,0.5)",
        }}
      >
        {previewSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt={field.label}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              opacity: isDraggingOver ? 0.35 : 1,
              transition: "opacity 0.25s ease",
            }}
          />
        )}

        {/* Drag-overlay / klikk-for-å-velge */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            color: "#d6e4ff",
            background: isDraggingOver
              ? "rgba(15, 27, 56, 0.55)"
              : "linear-gradient(180deg, rgba(15,27,56,0) 0%, rgba(15,27,56,0.55) 100%)",
            transition: "background 0.25s ease, opacity 0.25s ease",
            opacity: isDraggingOver ? 1 : previewSrc ? 0 : 1,
            pointerEvents: "none",
          }}
        >
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span
            style={{
              fontSize: 12,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              fontWeight: 500,
            }}
          >
            {isDraggingOver ? "Slipp for å laste opp" : "Klikk eller dra inn et bilde"}
          </span>
        </div>

        {uploading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(11,16,29,0.7)",
              backdropFilter: "blur(2px)",
              gap: 12,
              color: "#d6e4ff",
            }}
          >
            <span className="inline-block w-7 h-7 border-2 border-white/30 border-t-white/90 rounded-full animate-spin" />
            <span style={{ fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Laster opp...
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          disabled={uploading}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button
          type="button"
          className="edit-pick-btn"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Laster opp..." : value ? "Bytt bilde" : "Velg bilde"}
        </button>
      </div>

      {field.help && (
        <p
          style={{
            marginTop: 10,
            fontSize: 12,
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.5,
          }}
        >
          {field.help}
        </p>
      )}
      {error && (
        <p className="admin-callout" style={{ marginTop: 10 }}>
          {error}
        </p>
      )}
    </div>
  );
};

// Klient-side resize hvis bildet er over ~3 MB. Returnerer en data-URL.
async function readAndMaybeResize(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Hvis bildet er lite nok, send som det er
  if (file.size < 3 * 1024 * 1024) return dataUrl;

  // Komprimer ved å skalere ned til maks 3000 px på lengste side
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const max = 3000;
      let { width, height } = img;
      if (width > max || height > max) {
        const scale = Math.min(max / width, max / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(dataUrl);
            return;
          }
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        },
        "image/jpeg",
        0.9
      );
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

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
        const res = await authFetch(`/api/admin/site-content?page=${activePage}`);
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
      const res = await authFetch("/api/admin/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: activePage, ...formData }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Feil ved lagring");
      }
      setMessage("Innholdet er lagret. Endringer er live umiddelbart.");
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
        Endre innholdet som vises på de offentlige sidene. Endringer blir
        synlige med en gang du lagrer.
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
              ) : field.type === "image" ? (
                <ImageField
                  field={field}
                  value={formData[field.name] || ""}
                  previousPath={field.pathField ? formData[field.pathField] : null}
                  onChange={({ url, path }) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field.name]: url,
                      ...(field.pathField ? { [field.pathField]: path } : {}),
                    }))
                  }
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
