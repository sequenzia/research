"use client";

import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { useState } from "react";

const videoId = "VbzmG08F_4Q";
const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

export function OverviewVideo() {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="overview-video">
      {playing ? (
        <iframe
          title="Before the Click | What Is Sequenzia Research?"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          ref={frame => frame?.focus({ preventScroll: true })}
        />
      ) : (
        <a
          className="overview-poster"
          aria-label="Play Before the Click"
          href={watchUrl}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setPlaying(true);
          }}
        >
          <Image src="/covers/before-the-click.jpg" alt="" width={1440} height={810}
            sizes="(max-width: 775px) 89vw, 690px" />
          <span><Play size={22} fill="currentColor" aria-hidden="true" />Before the Click</span>
        </a>
      )}
      <figcaption>
        <span>AI-generated video · 1:05</span>
        <a href={watchUrl}>Watch on YouTube<ArrowUpRight size={15} aria-hidden="true" /></a>
      </figcaption>
    </figure>
  );
}
