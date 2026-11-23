/**
 * Offentlige sider bygges statisk og fornyes i bakgrunnen (ISR).
 *
 * Hvis databasen feiler mens en side fornyes, skal feilen kastes videre: da
 * beholder Next den forrige, fungerende versjonen i stedet for å cache en
 * tom side. Under selve byggingen (f.eks. lokalt uten databasetilgang)
 * logger vi bare, så bygget ikke stopper.
 */
export function failUnlessBuilding(error, label) {
  console.error(label, error);
  if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
}
