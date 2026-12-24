"use client";

import Image from "next/image";
import Link from "@/components/site-link";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Clock3, MapPin, Moon, Navigation, Play, Sun, X } from "lucide-react";
import { useDirectionsUrl } from "@/hooks/use-directions-url";
import { siteConfig } from "@/lib/site";
import { useSheet } from "./shared";
import { GoogleReviews } from "./google-reviews";
import { CareStar } from "./brand-art";
import { Logo } from "@/components/logo";
import "./shop-shore.css";
import { MotionScene } from "./motion";

export function Shops({ googleReviewsEnabled }: { googleReviewsEnabled: boolean }) {
  const [night, setNight] = useState(false);
  const routeDialog = useSheet();
  const routeVideo = useRef<HTMLVideoElement>(null);
  const routeOpener = useRef<HTMLButtonElement>(null);
  const directions = useDirectionsUrl();

  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) routeVideo.current?.pause(); };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);

  return (
    <main id="main" className="marketing-main object-home shops">
      <div className="shop-heading">
        <h1>Dükkânlarımız</h1>
      </div>
      <section className="shop-destination" aria-labelledby="shop-title" data-night={night}>
        <div className="shop-welcome">
          <div className="shop-photo">
            <Image unoptimized src={night ? "/images/shop/bakirkoy-night-drive.webp" : "/images/shop/bakirkoy-owner-202608.webp"} alt={night ? "Bakırköy Yıkat dükkânının akşam ışıkları ve mavi tabelası" : "Bakırköy Yıkat dükkânının mavi tabelası ve cam giriş kapısı"} loading="eager" width={1000} height={1333} sizes="(max-width: 600px) 100vw, 480px" className={night ? "shop-night-photo" : ""}/>
            <div className="shop-photo-switch" role="group" aria-label="Dükkân fotoğrafını seç">
              <button type="button" aria-pressed={!night} onClick={() => setNight(false)}><Sun size={16} aria-hidden="true" />Gündüz</button>
              <button type="button" aria-pressed={night} onClick={() => setNight(true)}><Moon size={16} aria-hidden="true" />Akşam</button>
            </div>
          </div>
          <div className="shop-info">
            <h2 id="shop-title">Bakırköy</h2>
            <p><MapPin size={21} aria-hidden="true"/>{siteConfig.address.street}</p>
            <dl>{siteConfig.hours.schedule.map((slot, index) => (
              <div key={slot.label}>
                <dt>{index === 0 && <Clock3 size={20} aria-hidden="true"/>}{slot.label}</dt>
                <dd>{slot.opens}–{slot.closes}</dd>
              </div>
            ))}</dl>
            <div className="shop-journey">
              <a className="destination-link" href={directions} target="_blank" rel="noopener noreferrer">
                <Navigation size={18} aria-hidden="true"/> Yol tarifi al
              </a>
              <button ref={routeOpener} type="button" className="shop-walk-button" aria-haspopup="dialog"
                onClick={() => { routeDialog.current?.showModal(); routeVideo.current?.play().catch(() => {}); }}>
                <span className="walk-play"><Play size={16} fill="currentColor" aria-hidden="true"/></span>
                Meydandan dükkâna
              </button>
            </div>
            <a className="shop-folded-map" href={directions} target="_blank" rel="noopener noreferrer" aria-label="Bakırköy dükkânına yol tarifi al">
              <Image unoptimized src="/images/map/dukkan-harita.webp" alt="Bakırköy’deki dükkânın haritadaki konumu" fill sizes="(max-width: 700px) 100vw, 600px" />
              <span className="map-beacon" aria-hidden="true" />
              <span className="map-attribution">© OpenStreetMap · © CARTO</span>
              <span className="map-open-arrow" aria-hidden="true">↗</span>
            </a>
            <div className="shop-links">
              <Link className="shop-detail-link" href="/bakirkoy-ayakkabi-temizleme">Bakırköy’de ayakkabı temizliği</Link>
              <GoogleReviews enabled={googleReviewsEnabled} />
            </div>
          </div>
        </div>
      </section>

      <section id="caddebostan" className="shop-shore" aria-labelledby="next-shop-title" data-night={night}>
        <div className="shore-note">
          <h2 id="next-shop-title">Caddebostan</h2>
          <p><strong>Yakında Anadolu Yakası’ndayız.</strong> Adresi ve açılış tarihini burada paylaşacağız.</p>
        </div>
        <Shoreline night={night} />
      </section>
      <dialog ref={routeDialog} className="shop-walk-dialog" aria-labelledby="walk-title" onClose={() => { routeVideo.current?.pause(); routeOpener.current?.focus(); }}>
        <div className="shop-walk-content">
          <div className="shop-walk-header"><h2 id="walk-title">Meydandan dükkâna</h2><button type="button" className="icon-button" aria-label="Videoyu kapat" onClick={() => routeDialog.current?.close()}><X size={21}/></button></div>
          <video ref={routeVideo} controls playsInline muted preload="none" poster="/images/shop/walk-poster.webp" aria-label="Bakırköy Meydanı’ndan Yıkat dükkânına yürüyüş rotası">
            <source src="/videos/shop/bakirkoy-walk.mp4" type="video/mp4"/>
            <track kind="captions" src="/videos/shop/bakirkoy-walk-tr.vtt" srcLang="tr" label="Türkçe" default/>
          </video>
          <a className="destination-link" href={directions} target="_blank" rel="noopener noreferrer">Haritada aç <ChevronRight size={19} aria-hidden="true"/></a>
        </div>
      </dialog>

    </main>
  );
}

function Shoreline({ night }: { night: boolean }) {
  return (
    <MotionScene className="shore-panorama">
      <svg viewBox="0 0 1440 435" fill="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="shore-bay" x2="0" y2="1">
            <stop stopColor="var(--water)" /><stop offset="1" stopColor="var(--deep-water)" />
          </linearGradient>
          <linearGradient id="shore-sail" x2=".92" y2="1">
            <stop stopColor="#64daff"/><stop offset=".5" stopColor="#0e80ed"/><stop offset="1" stopColor="#044199"/>
          </linearGradient>
          <linearGradient id="shore-orb" x2="0" y2="1">
            <stop stopColor={night ? "#f6fdff" : "#fff5b6"}/><stop offset="1" stopColor={night ? "#98d7ff" : "#ffbb82"}/>
          </linearGradient>
          <g id="shore-pine" fill="var(--pines)">
            <path d="M-6 5l3-199h7L8 5Z" fill="var(--trunk)"/>
            <path d="M0-124q-16-51-54-56m55 38q14-39 55-45" stroke="var(--trunk)" strokeWidth="7"/>
            <path d="M-64-161c-54 3-49-54-10-57 10-41 54-48 78-35 18-17 57 1 57 25 42-8 64 49 17 60q-74 20-142 7Z"/>
            <path d="M-94-173c53 18 91-19 104-42 29 10 55 1 76-7 31 13 24 48-8 54q-106 30-172-5Z" fill="var(--shade)"/>
          </g>
          <path id="shore-gull" d="M-26-9Q-6-8 0 9 6-9 28-12" stroke={night ? "#f1faff" : "#2282d9"} strokeWidth="5" strokeLinecap="round"/>
          <g id="shore-yacht" fill="white">
            <path d="M-39 0h83L30 9h-58ZM-3-7v-82L-34-7Zm8 0v-69L36-7Z"/>
            <path d="M-37 15h66" stroke="white" strokeWidth="3" strokeLinecap="round"/>
          </g>
        </defs>
        <g className="shore-sun">
          <circle cx="423" cy="172" r="136" fill="#fff" opacity=".15"/>
          <circle cx="423" cy="172" r="104" fill="#fff" opacity=".32"/>
          <circle cx="423" cy="172" r="77" fill="url(#shore-orb)"/>
        </g>
        <g className="shore-gulls">
          <use href="#shore-gull" transform="translate(896 88) scale(.7)" />
          <use href="#shore-gull" transform="translate(964 122) rotate(-12)" />
          <use href="#shore-gull" transform="translate(885 155) scale(.46)"/>
        </g>
        <path d="M0 138q119-44 254 9t260 53q67-57 172-1t199-12q125-72 217-19t177-1q80-48 161-30v150H0Z" fill="var(--distant)"/>
        <path d="M0 174c147-32 256-5 332 37q69-29 124 3t261 34c190 4 206-66 288-64q99 0 145 25c69-74 187-78 290-54v125H0Z" fill="var(--coast)"/>
        <path d="M0 249H1440V435H0Z" fill="url(#shore-bay)"/>
        <path d="M0 249h1440" stroke="#d9f6ff" strokeWidth="4"/>
        <g className="shore-wake" stroke="white" strokeLinecap="round" opacity=".72" strokeWidth="4">
          <path d="M48 274h177m13 80h119m97-68h87m-43 27h100m332-50h120m-207 62h98m202-25h80m-399 91h137m47 25h62m217-63h177"/>
          <path d="M368 404h156m389-35h213M115 315h98m59-46h83m245-12h85" strokeWidth="7"/>
        </g>
        <use className="shore-wide" href="#shore-yacht" transform="translate(322 293) scale(.98)"/>
        <use className="shore-wide" href="#shore-yacht" transform="translate(1064 301) scale(1.29)"/>
        <use href="#shore-yacht" transform="translate(885 271) scale(.47)"/>
        <g transform="translate(720 330)">
          <g className="shore-sailboat">
            <path d="M-155 0h325l-51 37h-220Z" fill="#09396b"/>
            <path d="M-155 0h325l-34 26h-259Z" fill="#f5fcff"/>
            <path d="M-145 7h298" stroke="#8fcdf7" strokeWidth="4"/>
            <path d="M0-235V0" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>
            <path d="M-7-222Q-61-166-145-23H-7Z" fill="url(#shore-sail)" stroke="#fff" strokeWidth="3"/>
            <path d="M-8-193q-87 109-109 170h-26q83-146 135-198Z" fill="#fff" opacity=".22"/>
            <g transform="translate(-101 -82) rotate(-4)" color="#fff"><Logo width={78}/></g>
            <path d="M8-202Q99-114 143-24L8-39Z" fill="#fff"/>
            <path d="M28-180Q97-103 143-24L89-30Q67-108 28-180Z" fill="#b0defe"/>
            <CareStar x={50} y={-82} radius={29} fill="#1986e9"/>
            <path d="M-156 37h294m-230 15H82m-120 12H9" stroke="#a8eaff" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
        <g className="shore-left">
          <path d="M-300 320H40q165-2 365 115h-705Z" fill="var(--shade)"/>
          <use className="shore-near" href="#shore-pine" transform="translate(72 350) scale(1.3)" />
          <use href="#shore-pine" transform="translate(210 366) scale(.8)" />
          <path d="M-300 367h390q123 0 181 68H-300Z" fill="var(--trunk)"/>
        </g>
        <g className="shore-right">
          <path d="M998 435q206-97 409-95h350v95Z" fill="var(--shade)"/>
          <use href="#shore-pine" transform="translate(1200 377) scale(.63)" />
          <use className="shore-near" href="#shore-pine" transform="translate(1337 365) scale(1.25)" />
          <path d="M1135 435q164-75 275-60h300v60Z" fill="var(--trunk)"/>
        </g>
        <g>
          <CareStar x={565} y={327} radius={15}/><CareStar x={832} y={394} radius={13}/><CareStar x={921} y={306} radius={9}/>
        </g>
      </svg>
    </MotionScene>
  );
}
