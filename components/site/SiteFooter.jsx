import Link from "next/link";
import Image from "next/image";
import "@styles/footer.css";

const navLinks = [
  { href: "/om-oss", label: "Om oss" },
  { href: "/veldedighet", label: "Veldedighet" },
  { href: "/medlemmer", label: "Medlemmer" },
  { href: "/alumni", label: "Alumni" },
  { href: "/connect", label: "Connect – medlemsportal" },
];

const joinLinks = [
  { href: "/infovors", label: "Infovors" },
  { href: "/soknad", label: "Søknad" },
];

const SiteFooter = () => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__brand">
        <Image
          src="/assets/images/SAV.avif"
          alt="Broderskapet Unitys emblem – Samhold, Akademia, Veldedighet"
          width={96}
          height={96}
          className="site-footer__logo"
        />
        <p className="site-footer__tagline italic-serif">
          <span className="gold-text">Samhold · Akademia · Veldedighet</span>
        </p>
        <p className="site-footer__desc">
          Broderskapet Unity er en studentforening ved NMBU – bygget på
          samhold, akademia og veldedighet.
        </p>
      </div>

      <div className="site-footer__col">
        <h2>Utforsk</h2>
        <ul>
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="site-footer__col">
        <h2>Bli medlem</h2>
        <ul>
          {joinLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="site-footer__col">
        <h2>Kontakt</h2>
        <ul>
          <li>
            <a href="mailto:styret@broderskapetunity.no">
              styret@broderskapetunity.no
            </a>
          </li>
          <li>NMBU · Ås, Norge</li>
        </ul>
        <div className="site-footer__social">
          <a
            href="https://www.instagram.com/broderskapetunity/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Broderskapet Unity på Instagram (åpnes i ny fane)"
          >
            <Image
              src="/assets/icons/instagram-white.svg"
              alt=""
              width={20}
              height={20}
            />
          </a>
          <a
            href="mailto:styret@broderskapetunity.no"
            aria-label="Send e-post til styret"
          >
            <Image
              src="/assets/icons/mail-white.svg"
              alt=""
              width={20}
              height={20}
            />
          </a>
        </div>
      </div>
    </div>

    <div className="site-footer__bottom">
      <span suppressHydrationWarning>© {new Date().getFullYear()} Broderskapet Unity · NMBU</span>
      <span className="site-footer__est">Anno MMV</span>
    </div>

  </footer>
);

export default SiteFooter;
