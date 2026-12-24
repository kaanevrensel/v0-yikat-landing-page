"use client";

import Link from "@/components/site-link";
import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ChevronRight, X } from "lucide-react";
import { ServiceWasher, type Choice, choices } from "./service-washer";
import { useDownload, useSheet } from "./shared";
import { useDirectionsUrl } from "@/hooks/use-directions-url";
import { siteConfig } from "@/lib/site";
import { WashBackdrop } from "./wash-backdrop";
import { CareGlyph, StorefrontArt } from "./brand-art";
import { ServiceArt } from "./service-art";
import { AppInvitation } from "./app-invitation";
import { PartnerInvitation } from "./partner-invitation";
import { WashingProcess } from "./washing-process";
import { byCourier, courierCopy, type CourierState } from "@/lib/courier-copy";

function Lettering({ line, offset }: { line: string; offset: number }) {
  return <span aria-hidden="true">{Array.from(line, (glyph, i) => (
    glyph === " " ? " " : <span key={i} className={glyph === "?" ? "spin-question" : "spin-letter"}
      style={{ "--beat": offset + i } as CSSProperties}>{glyph}</span>
  ))}</span>;
}

// caseLink: the server-rendered way into the before/after gallery (nothing while no pair is published).
// courier: the live courier switch read on the server (null = unknown).
export function HomePage({ caseLink, courier = null }: { caseLink?: ReactNode; courier?: CourierState }) {
  const [selected, setSelected] = useState<Choice>(choices[0]);
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const sheet = useSheet();
  const opener = useRef<HTMLButtonElement | null>(null);
  const directions = useDirectionsUrl();
  const download = useDownload();

  function choose(choice: Choice, event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setSelected(choice);
    setInstant(event.detail === 0);
    sheet.current?.showModal();
  }
  function openDownload() {
    sheet.current?.close();
    download();
  }
  const whatsapp = new URL(siteConfig.whatsappHref);
  whatsapp.searchParams.set("text", `Merhaba, ${selected.name.toLocaleLowerCase("tr-TR")} için bilgi almak istiyorum.`);

  return (
    <main id="main" className="marketing-main object-home">
      <section className="object-hero" aria-labelledby="home-title">
        <WashBackdrop paused={paused} />
        <div className="spin-poster">
          <h1 id="home-title" aria-label="Yıkattın mı bro?">
            <Lettering line="Yıkattın" offset={0} />{" "}
            <Lettering line="mı bro?" offset={8} />
            <svg aria-hidden="true" viewBox="0 0 480 42" fill="currentColor">
              <path d="M6 28C82 4 257-9 415 12C485 22 502 31 442 26Q240 9 33 40C10 44 -7 34 6 28Z"/>
            </svg>
          </h1>
        </div>
        <ServiceWasher paused={paused} toggle={() => setPaused(value => !value)} choose={choose} courierEnabled={courier === true} />
        <div className="object-quick-actions">
          <button type="button" className="contact-action contact-primary" onClick={download}><span className="contact-mark"><CareGlyph kind="app" /></span><span>Yıkat’ı indir</span></button>
          <a className="contact-action" href={siteConfig.whatsappHref} target="_blank" rel="noopener noreferrer"><span className="contact-mark"><CareGlyph kind="message" /></span><span>WhatsApp’tan yaz</span></a>
        </div>
      </section>

      <AppInvitation />

      <WashingProcess caseLink={caseLink} />

      <section className="shops-invitation" aria-labelledby="shops-title">
        <StorefrontArt />
        <div>
          <h2 id="shops-title">Bir de yüz yüze tanışalım.</h2>
          <p><Link href="/bakirkoy-ayakkabi-temizleme" className="underline underline-offset-4">Bakırköy’de ayakkabı temizliği</Link><br />Caddebostan yakında.</p>
          <Link className="object-discover" href="/dukkanlarimiz" prefetch="auto">Dükkânlarımız <ChevronRight size={19} aria-hidden="true" /></Link>
        </div>
      </section>

      <PartnerInvitation />

      <dialog
        ref={sheet}
        className="service-action-sheet"
        data-instant={instant}
        aria-labelledby="service-action-title"
        onClose={() => opener.current?.focus()}
      >
        <div className="service-action-content">
          <button type="button" className="icon-button service-sheet-close" aria-label="Pencereyi kapat" onClick={() => sheet.current?.close()}><X size={22} /></button>
          <div className="service-ticket-top">
            <ServiceArt kind={selected.key} className="service-sheet-image" />
            <h2 id="service-action-title">{selected.name}</h2>
          </div>
          <p className="service-availability-note">{selected.key === "ayakkabi" ? byCourier(courier, courierCopy.homeShoeNote.on, courierCopy.homeShoeNote.off, courierCopy.homeShoeNote.unknown) : "Bu hizmet için hazırlıklarımız sürüyor. Şimdilik ayakkabılarını temizliyoruz."}</p>
          <div className="ticket-perforation" aria-hidden="true" />
          <div className="service-ticket-actions">
            {selected.key === "ayakkabi" && <a className="ticket-action" href={directions} target="_blank" rel="noopener noreferrer"><CareGlyph kind="place" /><span>Dükkâna getir</span><ChevronRight aria-hidden="true" size={20} /></a>}
            <a className="ticket-action" href={whatsapp.toString()} target="_blank" rel="noopener noreferrer"><CareGlyph kind="message" /><span>WhatsApp’tan sor</span><ChevronRight aria-hidden="true" size={20} /></a>
          </div>
          <div className="service-app-actions">
            <button type="button" onClick={openDownload}>Uygulamayı indir</button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
