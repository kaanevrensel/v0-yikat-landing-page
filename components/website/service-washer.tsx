import Image from "next/image";
import { Plus } from "lucide-react";
import type { CSSProperties, MouseEvent } from "react";
import { Logo } from "@/components/logo";

export const choices = [
  { name: "Ayakkabı", key: "ayakkabi", tilt: -8 },
  { name: "Kuru temizleme", key: "dry-cleaning", tilt: -19 },
  { name: "Ütü", key: "utu", tilt: 15 },
  { name: "Çamaşır", key: "kiloyla", tilt: -12 },
  { name: "Yorgan & battaniye", key: "hacimli", tilt: 11 },
] as const;
export type Choice = (typeof choices)[number];

// Deliberately composed rather than random, so the first paint and the reduced
// motion scene have the same silhouette. All coordinates scale with the washer.
const bubbles = [
  [12, 50, 7], [18, 8, 4], [13, 58, 2], [67, 10, 3], [95, 56, 5],
  [34, 88, 5], [62, 82, 9], [56, 82, 3], [74, 29, 5], [30, 35, 6],
  [23, 59, 11], [29, 63, 5], [72, 50, 8], [82, 59, 3], [90, 20, 5],
] as const;

type Dial = { paused: boolean; toggle: () => void };
function EnamelWasher({ paused, toggle }: Dial) {
  const action = paused ? "Su animasyonunu oynat" : "Su animasyonunu duraklat";
  return (
    <div className="washer-housing">
      <div className="washer-face">
        <Logo className="washer-emblem" />
        <button type="button" aria-label={action} title={action} className="washer-knob" onClick={toggle} />
        <span className="washer-lights"><i /><i /><i /></span>
        <div className="washer-door" aria-hidden="true">
          <div className="washer-window">
            <div className="washer-spin" />
            <div className="washer-water" />
            <svg className="foam-trail" viewBox="0 0 200 200" fill="none" strokeLinecap="round">
              <path d="M13 84C23 17 111 -9 164 45Q126 18 84 40C49 57 29 58 13 84Z" fill="#66eaff" opacity=".76"/>
              <path d="M25 54Q64 0 129 20M166 57Q186 86 166 112T94 156Q61 168 39 158" stroke="#ecffff" strokeWidth="3"/>
              <path d="M8 93Q12 58 48 37M179 63Q217 155 116 189" stroke="#a6eeff" strokeWidth="2"/>
              <g fill="#efffff">
                <circle cx="41" cy="68" r="4"/><circle cx="49" cy="59" r="1.8"/>
                <circle cx="124" cy="35" r="2.2"/><circle cx="145" cy="26" r="3"/>
                <circle cx="184" cy="120" r="5"/><circle cx="175" cy="134" r="2"/>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ServiceWasher({ choose, courierEnabled, paused, toggle }: Dial & { courierEnabled: boolean; choose: (choice: Choice, event: MouseEvent<HTMLButtonElement>) => void }) {
  const available = courierEnabled ? "Uygulamada ve dükkânda" : "Dükkânda";
  return (
    <div className="washer" id="hizmetler">
      <svg className="washer-wake" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="white" strokeLinecap="round">
        <path d="M116 455C-40 476 51 309 264 211S622 133 560 241" strokeWidth="2" />
        <path d="M28 359C125 218 388 109 521 132M182 443C286 423 517 300 556 226" strokeOpacity=".64" />
        <path d="M46 404Q47 372 86 336Q50 379 56 397Z" fill="white" />
      </svg>
      <EnamelWasher paused={paused} toggle={toggle} />
      <div className="washer-foam" aria-hidden="true">
        {bubbles.map(([x, y, size], index) => (
          <span key={index} style={{ left: x + "%", top: y + "%", width: size + "%", animationDelay: -index * .47 + "s" }} />
        ))}
      </div>
      <div role="group" aria-label="Neyi yıkatalım?">
      {choices.map((choice, index) => (
        <button
          key={choice.key}
          id={`hizmet-${choice.key}`}
          type="button"
          className={`wash-object wash-${choice.key}`}
          style={{ "--tilt": `${choice.tilt}deg`, "--order": index } as CSSProperties}
          aria-label={choice.name}
          aria-describedby={`availability-${choice.key}`}
          onClick={event => choose(choice, event)}
          aria-haspopup="dialog"
        >
          <span className="wash-tumble">
            <Image unoptimized src={`/images/services/hero-v2/${choice.key}.webp`} alt="" width={512} height={512}
              fetchPriority={index === 0 ? "high" : "auto"} loading="eager" draggable={false} />
          </span>
          <span className="wash-popup">
            <Plus aria-hidden="true" size={16} strokeWidth={3} />
            <span>
              {choice.name}
              <span id={`availability-${choice.key}`}>{index === 0 ? available : "Yakında"}</span>
            </span>
          </span>
        </button>
      ))}
      </div>
      <svg className="washer-shine" aria-hidden="true" viewBox="0 0 600 600" fill="white">
        <path d="M185 255Q189 218 218 217Q187 212 185 179Q180 212 152 217Q180 218 185 255Z" />
        <path d="M433 433Q435 412 452 409Q435 407 433 386Q431 407 414 409Q431 412 433 433Z" />
        <path d="M487 55Q490 26 513 24Q490 21 487 -7Q484 21 461 24Q484 26 487 55Z" />
      </svg>
    </div>
  );
}
