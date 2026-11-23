import Link from "next/link";
import Image from "next/image";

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

    <style>{`
      .site-footer {
        position: relative;
        width: 100%;
        padding: 72px 24px 24px;
        background: linear-gradient(180deg, #04060e 0%, #01020a 100%);
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        overflow: hidden;
        color: rgba(255, 255, 255, 0.75);
      }
      .site-footer::before {
        content: "";
        position: absolute;
        top: -1px;
        left: 50%;
        transform: translateX(-50%);
        width: 300px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #6a95d6, transparent);
      }
      .site-footer::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(600px 200px at 50% 0%, rgba(74, 125, 198, 0.15), transparent 70%);
        pointer-events: none;
      }
      .site-footer__inner {
        position: relative;
        max-width: 1200px;
        margin: 0 auto;
        display: grid;
        grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
        gap: 48px;
        padding-bottom: 48px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .site-footer__brand {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .site-footer__logo {
        object-fit: contain;
        width: 72px;
        height: 72px;
      }
      .site-footer__tagline {
        font-size: 1.15rem;
        font-style: italic;
        letter-spacing: 0.02em;
      }
      .site-footer__desc {
        font-size: 0.9rem;
        line-height: 1.7;
        color: rgba(255, 255, 255, 0.55);
        max-width: 320px;
      }
      .site-footer__col h2 {
        font-family: "Inter", sans-serif;
        text-transform: uppercase;
        letter-spacing: 0.22em;
        font-size: 0.72rem;
        font-weight: 500;
        color: #a9c4f2;
        margin-bottom: 18px;
      }
      .site-footer__col ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .site-footer__col a {
        color: rgba(255, 255, 255, 0.7);
        font-size: 0.92rem;
        transition: color 0.3s ease;
      }
      .site-footer__col a:hover {
        color: #d6e4ff;
      }
      .site-footer__col li {
        font-size: 0.92rem;
        color: rgba(255, 255, 255, 0.7);
      }
      .site-footer__social {
        display: flex;
        gap: 12px;
        margin-top: 18px;
      }
      .site-footer__social a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        transition: background 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
      }
      .site-footer__social a:hover {
        background: rgba(74, 125, 198, 0.15);
        border-color: rgba(74, 125, 198, 0.5);
        transform: translateY(-2px);
      }
      .site-footer__social img {
        opacity: 0.85;
        transition: opacity 0.3s ease;
      }
      .site-footer__social a:hover img {
        opacity: 1;
      }
      .site-footer__bottom {
        position: relative;
        max-width: 1200px;
        margin: 20px auto 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 20px;
        font-family: "Inter", sans-serif;
        font-size: 0.78rem;
        color: rgba(255, 255, 255, 0.6);
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .site-footer__est {
        font-family: "Playfair Display", serif;
        font-style: italic;
        color: #8fb0e0;
        letter-spacing: 0.3em;
      }
      @media (max-width: 900px) {
        .site-footer__inner {
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .site-footer__brand {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 560px) {
        .site-footer {
          padding: 56px 20px 20px;
        }
        .site-footer__inner {
          grid-template-columns: 1fr;
          gap: 32px;
          padding-bottom: 32px;
        }
        .site-footer__bottom {
          flex-direction: column;
          gap: 8px;
          text-align: center;
        }
      }
    `}</style>
  </footer>
);

export default SiteFooter;
