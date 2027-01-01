import localFont from "next/font/local";
const outfit = localFont({
  src: "../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  preload: true,
  variable: "--outfit",
});
import "@fontsource-variable/playfair-display";
import "./style.css";
import "./finish.css";
import "./hero.css";
import "./reference.css";
import "./portrait.css";
export const metadata = {
  title: "Dr. Umang Khanna | Ions India Homeopathy",
  description:
    "Explore the practice, browse health topics and learn about homeopathy.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>{children}</body>
    </html>
  );
}
