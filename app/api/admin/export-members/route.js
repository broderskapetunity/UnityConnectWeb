import { requireAdmin } from "@lib/server/auth";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";

const BASE_COLUMNS = [
  "id",
  "firstName",
  "lastName",
  "mail",
  "alternativeMail",
  "number",
  "status",
  "admissionDate",
  "birthDate",
  "study",
  "exchange",
  "graduation",
  "boardRole",
  "hometown",
  "address",
  "postalCode",
  "city",
  "address_hide",
  "postalCode_hide",
  "city_hide",
  "number_hide",
  "mail_hide",
  "alternativeMail_hide",
  "workplace",
  "earlierWorkplace",
  "position",
  "earlierPositions",
  "properties",
  "samfunnet",
  "instagram",
  "facebook",
  "linkedIn",
  "x",
  "accountNumber",
  "isAdmin",
  "registeredAt",
  "updatedAt",
  "updatedBy",
];

const formatValue = (value) => {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.join("; ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const escapeCsv = (value) => {
  const formatted = formatValue(value);
  const needsQuotes = /[",\n]/.test(formatted);
  const escaped = formatted.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
};

const buildCsv = (members) => {
  if (!members.length) return "id\n";

  const allKeys = members.reduce((set, member) => {
    Object.keys(member).forEach((key) => {
      if (key !== "profilePicture") set.add(key);
    });
    return set;
  }, new Set(BASE_COLUMNS));

  const remainingKeys = Array.from(allKeys).filter(
    (key) => !BASE_COLUMNS.includes(key)
  );
  const columns = BASE_COLUMNS.filter((key) => allKeys.has(key)).concat(
    remainingKeys.sort()
  );

  const header = columns.join(",");
  const rows = members.map((member) =>
    columns.map((column) => escapeCsv(member[column])).join(",")
  );

  return [header, ...rows].join("\n");
};

export async function GET(request) {
  const { error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("members").select("*");
    if (error) throw new Error(error.message);

    // Drop heavy profilePicture from CSV (base64 blob)
    const members = (data || []).map(({ profilePicture, ...rest }) => rest);

    const csv = buildCsv(members);
    const today = new Date().toISOString().slice(0, 10);

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="members_${today}.csv"`,
      },
    });
  } catch (error) {
    console.error("Feil ved eksport av medlemmer:", error.message);
    return new Response(
      JSON.stringify({ error: "Kunne ikke hente medlemsdata." }),
      { status: 500 }
    );
  }
}
