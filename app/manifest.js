export default function manifest() {
  return {
    name: "Broderskapet Unity",
    short_name: "Unity",
    description: "Studentforening ved NMBU i Ås, stiftet i 2005.",
    start_url: "/",
    display: "browser",
    background_color: "#04060e",
    theme_color: "#04060e",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
