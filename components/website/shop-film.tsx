"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Play, RotateCcw } from "lucide-react";
import { useScenePlayback } from "./motion";

/** One policy for the real drying rack on both the homepage and the shoe guide. */
export function ShopFilm() {
  const { ref, visible, tabVisible, playing: automatic } = useScenePlayback(.1);
  const video = useRef<HTMLVideoElement>(null);
  const generation = useRef(0);
  const [intent, setIntent] = useState<"auto" | "play" | "pause">("auto");
  const [phase, setPhase] = useState<"paused" | "loading" | "playing" | "error">("paused");
  const inView = visible && tabVisible;
  const run = inView && (intent === "play" || (intent === "auto" && automatic));

  const play = useCallback(() => {
    const player = video.current;
    if (!player) return;
    const attempt = ++generation.current;
    player.muted = true;
    setPhase("loading");
    player.play().catch(error => {
      // Ignore a promise belonging to a previous attempt after scrolling or pausing.
      if (attempt !== generation.current) return;
      setIntent("pause");
      setPhase(error.name === "NotAllowedError" ? "paused" : "error");
    });
  }, []);

  useEffect(() => {
    if (!run) {
      generation.current++;
      video.current?.pause();
    } else if (video.current?.paused) play();
  }, [run, play]);

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (phase === "playing" || phase === "loading") {
      generation.current++;
      setIntent("pause");
      player.pause();
      setPhase("paused");
    } else {
      if (phase === "error") player.load();
      setIntent("play");
      play(); // Must run synchronously in the user gesture on iOS.
    }
  }

  const playing = phase === "playing" || phase === "loading";
  return <div className="shop-film" ref={ref}>
    <video ref={video} autoPlay={run} loop muted playsInline controls={!visible} preload="none"
      poster="/images/care/drying-cabinet-20261015.webp"
      onPlaying={() => setPhase("playing")}
      onWaiting={() => { if (run) setPhase("loading"); }}
      onPause={() => setPhase(current => current === "error" ? "error" : "paused")}
      aria-label="Bakırköy dükkânındaki ayakkabı kurutma dolabı">
      <source src="/videos/care/drying-cabinet-20261015.mp4" type="video/mp4"
        onError={() => { generation.current++; setIntent("pause"); setPhase("error"); }}/>
      <track kind="captions" src="/videos/care/drying-cabinet-20261015-tr.vtt" srcLang="tr" label="Türkçe" default/>
    </video>
    {visible && <button type="button" className="washing-play" data-playing={phase === "playing"} onClick={toggle} aria-busy={phase === "loading"} aria-label={phase === "error" ? "Videoyu yeniden dene" : playing ? "Dükkân videosunu duraklat" : "Dükkân videosunu oynat"}>
      {phase === "loading" ? <LoaderCircle className="washing-loading" size={19} aria-hidden="true"/> : phase === "error" ? <RotateCcw size={19} aria-hidden="true"/> : playing ? null : <Play size={19} fill="currentColor" aria-hidden="true"/>}
    </button>}
    {phase === "error" && <span className="sr-only" role="status">Video yüklenemedi. Yeniden deneyebilirsin.</span>}
  </div>;
}
