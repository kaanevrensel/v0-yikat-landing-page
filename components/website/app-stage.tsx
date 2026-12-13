"use client";

import { useState } from "react";
import { ArrowDown, Camera, CalendarClock, PackageCheck, House, Download } from "lucide-react";
import { PhonePreview, type PhoneMode } from "./phone";
import { CareObject } from "./care-objects";
import { CareStar, TimeDial } from "./brand-art";
import { MotionScene } from "./motion";
import { DownloadButton } from "./shared";
import { byCourier, courierCopy, type CourierState } from "@/lib/courier-copy";

const views = [
  { mode: "home", label: "Ana sayfa", icon: House },
  { mode: "photos", label: "Fotoğraflar", icon: Camera },
  { mode: "plan", label: "Zaman seçimi", icon: CalendarClock },
  { mode: "track", label: "Sipariş takibi", icon: PackageCheck },
] as const;

const captions = {
  home: "Yıkat ana ekranı",
  photos: "Örnek sipariş · İlk fotoğraf",
  plan: "Örnek sipariş · Teslimat saati",
  track: "Örnek sipariş · Öncesi ve sonrası",
};

function Pool() {
  return (
    <div className="phone-pool" aria-hidden="true">
      <svg viewBox="0 0 640 640" fill="none">
        <defs>
          <linearGradient id="pool-light" x1="0" x2=".34" y1="0" y2="1">
            <stop stopColor="#a3e3ff" />
            <stop offset=".45" stopColor="#48b9ff" />
            <stop offset="1" stopColor="#1572de" />
          </linearGradient>
        </defs>
        <path d="M309 46C437 22 581 95 594 229C610 399 515 575 339 593C160 611 29 501 44 339C58 196 161 74 309 46Z" fill="url(#pool-light)" />
        <path d="M36 425C97 598 374 579 528 442C609 370 646 242 594 164" stroke="#fff" strokeWidth="2" strokeOpacity=".8" />
        <path d="M4 357C135 523 418 536 591 379M87 475C146 594 432 583 548 471" stroke="#e9fbff" strokeWidth="1.5" strokeOpacity=".8" />
        <CareStar x={92} y={278} radius={26} />
        <CareStar x={116} y={247} radius={9} />
        <CareStar x={520} y={449} radius={22} />
        <CareStar x={550} y={432} radius={10} />
      </svg>
      <span /><span /><span /><span />
    </div>
  );
}

export function AppStage({ courier = null }: { courier?: CourierState }) {
  const [mode, setMode] = useState<PhoneMode>("home");
  const [instant, setInstant] = useState(false);
  const { on, off, unknown } = courierCopy.productAvailability;
  const availability = byCourier(courier, on, off, unknown);


  return (
    <section className="app-object-section app-object-product" aria-labelledby="product-title">
      <h1 id="product-title" className="sr-only">Yıkat uygulaması</h1>
      <MotionScene className="app-object-scene">
        <div className="product-pitch">
          <h2><span>Bir fotoğrafla</span> <em>başla.</em></h2>
          <p className="product-availability">{availability}</p>
        </div>
        <div className="product-reel" role="group" aria-label="Uygulama önizlemesini seç">
          {views.map((view) => (
            <button
              type="button"
              key={view.mode}
              aria-label={view.label}
              aria-controls="product-preview"
              aria-pressed={mode === view.mode}
              onClick={event => {
                setInstant(event.detail === 0);
                setMode(view.mode);
              }}
            >
              <view.icon size={22} aria-hidden="true" />
              <span>{view.label}</span>
            </button>
          ))}
        </div>
        <div className="preview-water" data-mode={mode} data-instant={instant}>
          <Pool />
          <div className="product-orbit" aria-hidden="true" key={mode}>
            {mode === "home" || mode === "photos" ? <CareObject kind="camera" /> : mode === "plan" ? <TimeDial slot={1}/> : <CareObject kind="parcel"/>}
          </div>
          <div id="product-preview" className="app-preview-holder" data-instant={instant}>
            <PhonePreview mode={mode} />
          </div>
          <p className="screen-caption" aria-live="polite">{captions[mode]}</p>
        </div>
        <div className="app-object-actions">
          <DownloadButton><Download size={18} aria-hidden="true" /> Uygulamayı indir</DownloadButton>
          <a href="#urun-deneyimi" className="object-discover subtle-discover">Kendin dene <ArrowDown aria-hidden="true" size={18} /></a>
        </div>
      </MotionScene>
    </section>
  );
}
