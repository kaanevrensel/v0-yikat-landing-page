"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Home,
  Check,
} from "lucide-react";
import { ActionGroup, DownloadButton } from "./shared";
import { AppStage } from "./app-stage";
import { ProductShore } from "./product-shore";
import "@/app/product-showcase.css";
import { serviceItems } from "./services";

import { useSceneSequence } from "./motion";
import { CareGlyph, TimeDial, type CareGlyphKind } from "./brand-art";
import { siteConfig } from "@/lib/site";
import { byCourier, courierCopy, type CourierState } from "@/lib/courier-copy";

// courier: the live courier switch read on the server (null = unknown).
export function ProductPage({ courier = null }: { courier?: CourierState }) {
  const pick = (copy: { on: string; off: string; unknown: string }) => byCourier(courier, copy.on, copy.off, copy.unknown);
  return (
    <main id="main" className="marketing-main centered-site product-showcase">
      <AppStage courier={courier} />
      <div className="product-examples" id="urun-deneyimi">
        <OrderDemo />
        <TrackingDemo />
      </div>
      <section className="faq-section wide section-space" aria-labelledby="product-questions">
        <div className="product-help">
          <CareGlyph kind="message" />
          <h2 id="product-questions">Aklına takılanlar</h2>
        </div>
        <div className="faq-list">
          <details>
            <summary>Yıkat uygulamasını nereden indirebilirim?<span><ChevronDown aria-hidden="true" size={20}/></span></summary>
            <p>
              iPhone için <a href={siteConfig.iosApp.storeUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Yıkat’ı App Store’dan indir</a>.
              {" Mağazadaki geliştirici adı "}{siteConfig.iosApp.developerName}{". Uygulama desteği ve işletme bilgileri için "}
              <Link href="/iletisim" className="underline underline-offset-4">iletişim sayfamıza</Link> göz atabilirsin.
            </p>
          </details>
          {[
            [
              "Adresime hizmet geliyor mu?",
              pick(courierCopy.productAddressFaq),
            ],
            [
              "Üye olmadan inceleyebilir miyim?",
              pick(courierCopy.productBrowseFaq),
            ],
            [
              "Alım ve teslim zamanı nasıl belirleniyor?",
              pick(courierCopy.productTimingFaq),
            ],
            [
              "Nasıl ödeme yapabilirim?",
              "Bakırköy dükkânında nakit ve kart geçerli. Uygulamanın online kart ödemelerinde iyzico altyapısı kullanılır. Siparişe açık hizmetler ve ödeme seçenekleri uygulamada gösterilir.",
            ],
            [
              "Android uygulaması ne zaman geliyor?",
              "Android uygulaması için henüz bir yayın tarihi paylaşmadık. Yayına girene kadar WhatsApp’tan bize ulaşabilirsin.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <span><ChevronDown aria-hidden="true" size={20}/></span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="closing-cta wide" aria-label="Yıkat’a ulaş">
        <ActionGroup />
      </section>
    </main>
  );
}

function OrderDemo() {
  const { ref, playing, active: step, select, manual, toggle } = useSceneSequence(3, 2400, .25);
  const [service, setService] = useState(0);
  const [address, setAddress] = useState(0);
  const [slot, setSlot] = useState(0);
  const choices = ["Ne yıkatalım?", "Nereden alalım?", "Ne zaman alalım?"];
  const times = ["09.00 – 13.00", "13.00 – 17.00", "17.00 – 21.00"];
  const addresses = ["Ev adresim", "İş adresim"];
  const values = [serviceItems[service].name, addresses[address], times[slot]];
  const options = [serviceItems.map(item => item.name), addresses, times][step];
  const selection = [service, address, slot][step];
  const update = [setService, setAddress, setSlot][step];
  return (
    <section className="order-demo-section" aria-labelledby="product-demo-title">
      <h2 className="experience-heading" id="product-demo-title">Nasıl Çalışır?</h2>
      <div className="sample-order motion-scene" ref={ref} data-playing={playing && !manual}>
        <div className="sample-dial" data-view={step}>
          <button type="button" className="sample-prop" onClick={toggle} aria-label={manual ? "Adımları oynat" : "Adımları duraklat"}>
            <span key={step + "-" + selection} aria-hidden="true">
            {step === 0 ? (
              <Image unoptimized src={"/images/services/hero-v2/" + serviceItems[service].image + ".webp"} width={240} height={240} alt="" />
            ) : step === 1 ? (
              <span className="pickup-marker">
                {address === 0 ? <Home size={54} /> : <Building2 size={54} />}
              </span>
            ) : <TimeDial slot={slot} />}
            </span>
          </button>
          <div className="sample-summary" role="group" aria-label="Sipariş örneğinin adımları">
            {choices.map((label, i) => (
              <button type="button" aria-pressed={step === i} key={label} onClick={() => select(i)}>
                <i aria-hidden="true">{step > i ? <Check size={16} /> : i+1}</i>
                <span>{label}<strong>{values[i]}</strong>
                  {i === 0 && service > 0 && <small>Yakında</small>}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="sample-options" data-options={step} role="group" aria-label={choices[step]}
          onFocus={event => { if (event.target.matches(":focus-visible")) select(step); }}>
          {options.map((option, i) => (
            <button type="button" aria-pressed={i === selection} key={option} aria-label={option}
              aria-describedby={step === 0 && i > 0 ? `sample-service-${i}` : undefined}
              onClick={() => { select(step); update(i); }}>
              {option}
              {step === 0 && i > 0 && <small id={`sample-service-${i}`}>Yakında</small>}
            </button>
          ))}
        </div>
        {step === 2 ? <DownloadButton>Uygulamayı keşfet</DownloadButton> :
          <button className="button primary" type="button" onClick={() => select(step+1)}>
            {step === 0 ? "Adres seçimine geç" : "Zamanını seç"} <ArrowRight size={18} aria-hidden="true" />
          </button>}
      </div>
    </section>
  );
}

const statuses = [
  {
    action: "Sipariş ver",
    label: "Sipariş alındı",
    art: "order" as CareGlyphKind,
  },
  {
    action: "Kapından alalım",
    label: "Kapından alındı",
    art: "collect" as CareGlyphKind,
  },
  {
    action: "Temizleniyor",
    label: "Temizleniyor",
    art: "wash" as CareGlyphKind,
  },
  {
    action: "Kapına bırakalım",
    label: "Kapına bırakıldı",
    art: "ready" as CareGlyphKind,
  },
];
function TrackingDemo() {
  const { ref, playing, active, select } = useSceneSequence(4, 1250);
  const [input, setInput] = useState<"pointer" | "keyboard" | null>(null);
  return (
    <section className="tracking-section care-tracking" aria-labelledby="care-steps-title">
      <div className="motion-scene" data-playing={playing} data-instant={input === "keyboard"} data-manual={input !== null}>
        <h2 id="care-steps-title" className="experience-heading">4 Adımda Yıkat</h2>
        <div className="care-stage" ref={ref} aria-label={statuses[active].label}>
          <ProductShore />
          {statuses.map(({ label, art }, i) => <div key={art} className="care-stage-layer" data-active={active === i} aria-hidden={active !== i}>
            <CareGlyph kind={art}/>
            <span className="care-stage-label">{label}</span>
          </div>)}
        </div>
        <div className="care-track" role="group" aria-label="Siparişin dört adımı">
          <span className="care-track-progress" data-reset={active === 0} aria-hidden="true" style={{ transform: `scaleX(${active / 3})` }}/>
          {statuses.map(({ action, art }, i) => (
            <button
              type="button"
              key={action}
              aria-pressed={active === i}
              className={i <= active ? "reached" : ""}
              onClick={event => { setInput(event.detail === 0 ? "keyboard" : "pointer"); select(i); }}
            >
              <CareGlyph kind={art} />
              <span>{action}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
