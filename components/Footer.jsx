"use client";

import Link from "next/link";
import Image from "next/image";

const Footer = () => (
  <footer className="connect-footer">
    <span>© {new Date().getFullYear()} Broderskapet Unity</span>
    <div style={{ display: "flex", gap: 18 }}>
      <Link
        href="https://www.instagram.com/broderskapetunity/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
      >
        <Image
          src="/assets/icons/instagram-white.svg"
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
        />
        <span className="hidden sm:inline">Instagram</span>
      </Link>
      <a
        href="mailto:styret@broderskapetunity.no"
        aria-label="Send e-post til styret@broderskapetunity.no"
      >
        <Image
          src="/assets/icons/mail-white.svg"
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
        />
        <span className="hidden sm:inline">styret@broderskapetunity.no</span>
      </a>
    </div>
  </footer>
);

export default Footer;
