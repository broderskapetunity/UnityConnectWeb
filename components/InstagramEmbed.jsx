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
    <section className="w-full bg-neutral-950 py-16 px-6 text-white">
      <div className="max-w-3xl mx-auto flex flex-col items-center gap-8">
        <div className="flex items-center gap-3">
          <Image
            src="/assets/icons/instagram.svg"
            alt=""
            width={28}
            height={28}
            className="object-contain invert"
          />
          <h2 className="text-xl font-semibold tracking-wide">
            Siste fra Instagram
          </h2>
        </div>

        <Link
          ref={containerRef}
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block w-full rounded-xl border border-white/10 hover:border-white/30 transition-colors bg-neutral-900"
          style={{
            height: `${(520 * scale)}px`,
            overflow: "hidden",
          }}
        >
          {!loaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-900">
              <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-neutral-950 to-transparent z-10" />
        </Link>

        <Link
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors px-6 py-3 rounded-full text-sm font-medium"
        >
          <Image
            src="/assets/icons/instagram.svg"
            alt=""
            width={18}
            height={18}
            className="object-contain invert"
          />
          Følg @broderskapetunity
        </Link>
      </div>
    </section>
  );
};

export default InstagramEmbed;
