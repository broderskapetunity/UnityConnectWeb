"use client";

import Link from "next/link";
import Image from "next/image";

const Footer = () => {
  return (
    <div className="w-full fixed bottom-0 left-0 right-0 bg-white border-t">
      <footer className="max-w-7xl mx-auto py-3 px-5 flex justify-between items-center">
        {/* Instagram-link til venstre */}
        <Link
          href="https://www.instagram.com/broderskapetunity/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2"
        >
          <Image
            src="/assets/icons/instagram.svg"
            alt="Instagram"
            width={24}
            height={24}
            className="object-contain"
          />
          <span className="text-sm text-gray-600 hidden sm:inline">
            Følg oss på Instagram
          </span>
        </Link>

        {/* E-post til høyre */}
        <Link
          href="mailto:styret@broderskapetunity.no"
          className="flex items-center gap-2"
        >
          <span className="text-sm text-gray-600 hidden sm:inline">Kontakt oss:</span>
          <Image
            src="/assets/icons/mail.svg"  // Bytt ut med riktig e-postikon
            alt="E-post"
            width={24}
            height={24}
            className="object-contain"
          />
        </Link>
      </footer>
    </div>
  );
};

export default Footer;
