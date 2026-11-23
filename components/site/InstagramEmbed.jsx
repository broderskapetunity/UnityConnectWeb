"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

const INSTAGRAM_URL = "https://www.instagram.com/broderskapetunity/";
const IFRAME_WIDTH = 768;
const TOP_OFFSET = -157;

const InstagramEmbed = () => {
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const containerRef = useRef(null);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        setScale(containerRef.current.offsetWidth / IFRAME_WIDTH);
      }
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative w-full py-24 px-6 text-white overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(800px_450px_at_50%_20%,rgba(74,125,198,0.14),transparent_70%)] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto flex flex-col items-center gap-10">
        <div className="text-center">
          <span className="eyebrow">@broderskapetunity</span>
          <span className="divider-gold" />
          <h2 className="italic-serif text-3xl sm:text-4xl md:text-5xl leading-tight">
            Siste fra <span className="gold-text">Instagram</span>
          </h2>
        </div>

        <div
          ref={containerRef}
          className="relative block w-full rounded-2xl border border-white/10 hover:border-[#6a95d6]/50 transition-all duration-500 bg-neutral-950 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.7)] hover:shadow-[0_30px_70px_-15px_rgba(74,125,198,0.35)]"
          // Fast sideforhold fra første render, så siden ikke hopper når
          // skaleringen regnes ut i nettleseren.
          style={{ aspectRatio: `${IFRAME_WIDTH} / 520`, overflow: "hidden" }}
        >
          {!loaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-950">
              <div className="w-8 h-8 border-2 border-[#6a95d6]/30 border-t-[#a9c4f2] rounded-full animate-spin" />
            </div>
          )}
          <iframe
            src="https://www.instagram.com/broderskapetunity/embed/"
            style={{
              position: "absolute",
              top: `${TOP_OFFSET * scale}px`,
              left: "0",
              width: `${IFRAME_WIDTH}px`,
              height: "1200px",
              border: "none",
              pointerEvents: "none",
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            scrolling="no"
            loading="lazy"
            title="Siste Instagram-innlegg fra Broderskapet Unity"
            onLoad={() => setLoaded(true)}
          />
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-neutral-950 to-transparent z-10" />
          {/* Hele forhåndsvisningen er klikkbar; knappen under er lenken for tastatur/skjermleser. */}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 z-20"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>

        <Link
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="gold-btn"
        >
          <Image
            src="/assets/icons/instagram-white.svg"
            alt=""
            width={18}
            height={18}
            className="object-contain"
          />
          Følg @broderskapetunity
        </Link>
      </div>
    </section>
  );
};

export default InstagramEmbed;
