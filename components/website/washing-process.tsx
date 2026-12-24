"use client";

import Image from "next/image";
import Link from "@/components/site-link";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ShopFilm } from "./shop-film";
import { useScenePlayback } from "./motion";

// "Nasıl temizliyoruz?" — one process per service, chosen from a pill row that
// follows the site navigation's sliding-highlight idea (owner request 2026-10-12:
// every service explains its care steps here, without changing the section's look).
// Shoes keep the real shop film; the other services show their hero sculpture
// until genuine footage exists. Upcoming services describe care principles without claiming availability; keep it short and free of prices, durations or guarantees.
const processes = [
  {
    key: "ayakkabi",
    name: "Ayakkabı",
    steps: [
      { title: "Malzemesine göre", text: "Süet, deri, kumaş. Her çift için uygun yöntemi seçiyoruz." },
      { title: "Fırça ve detay", text: "Fırçalama ve detay temizliğiyle her bölgeye ayrı çalışıyoruz." },
      { title: "Özenle kurutma", text: "Temizlenen ayakkabıları kurutma dolabına alıyoruz." },
    ],
  },
  {
    key: "dry-cleaning",
    name: "Kuru temizleme",
    steps: [
      { title: "Etiketine göre", text: "Bakım etiketi ve kumaş, uygun yöntemin başlangıç noktası." },
      { title: "Leke kontrolü", text: "Lekenin kaynağı ve önceki işlemler ayrı değerlendirilir." },
      { title: "Hazırlık ve paketleme", text: "Temizlik sonrası kontrol ve paketleme birlikte planlanır." },
    ],
  },
  {
    key: "kiloyla",
    name: "Çamaşır",
    steps: [
      { title: "Ayırarak", text: "Renk, kumaş ve bakım etiketi birlikte değerlendirilir." },
      { title: "Uygun programda", text: "Yıkama ve kurutma koşulları ürünün etiketinden seçilir." },
      { title: "Katlayıp teslim", text: "Temiz ve tamamen kuru parçalar katlamaya hazırlanır." },
    ],
  },
  {
    key: "utu",
    name: "Ütü",
    steps: [
      { title: "Kumaşına göre", text: "Isı ve buhar sınırı kumaşa ve bakım etiketine göre belirlenir." },
      { title: "Detaylara özen", text: "Yaka, manşet ve pililer parçanın yapısına göre ele alınır." },
      { title: "Giyilmeye hazır", text: "Son kontrolün ardından uygun askı veya katlama seçilir." },
    ],
  },
  {
    key: "hacimli",
    name: "Yorgan & battaniye",
    steps: [
      { title: "Dolgusuna göre", text: "Dolgu türü ve bakım etiketi yöntemi belirler." },
      { title: "Hacmine uygun yıkama", text: "Hacim, dolgu ve etiket birlikte değerlendirilir." },
      { title: "Tam kurutma", text: "Yalnız yüzeyin değil, dolgunun da kuruması gerekir." },
    ],
  },
] as const;

export function WashingProcess({ caseLink }: { caseLink?: ReactNode } = {}) {
  const { ref, playing: inView } = useScenePlayback();
  const [active, setActive] = useState(0);
  // Keyboard changes swap content at once; pointer changes get a short fade.
  const [instant, setInstant] = useState(true);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [highlight, setHighlight] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  // Not named `process`: Next's server build guards useLayoutEffect with a global
  // `process.env` check, and a local `process` breaks the webpack prerender.
  const selected = processes[active];

  // One highlight slides to the measured position of the selected pill.
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabs.current[active];
      if (tab) setHighlight({ x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    const list = tabs.current[active]?.parentElement;
    if (list) observer.observe(list);
    for (const tab of tabs.current) if (tab) observer.observe(tab);
    return () => observer.disconnect();
  }, [active]);

  function select(index: number, viaKeyboard: boolean) {
    setInstant(viaKeyboard);
    setActive(index);
    if (viaKeyboard) tabs.current[index]?.focus();
  }
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = processes.length - 1;
    const next = event.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : event.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    select(next, true);
  }

  return <section className="washing-process" aria-labelledby="washing-title">
    <div className="washing-copy">
      <h2 id="washing-title">Nasıl temizliyoruz?</h2>
      <div className="washing-tabs" role="tablist" aria-label="Hizmet seç" data-ready={highlight !== null} data-instant={instant}>
        {highlight && <span className="washing-tab-highlight" aria-hidden="true" style={{ width: highlight.width, height: highlight.height, transform: `translate(${highlight.x}px, ${highlight.y}px)` }}/>}
        {processes.map((item, index) => <button
          key={item.key}
          ref={node => { tabs.current[index] = node; }}
          type="button"
          role="tab"
          id={`washing-tab-${item.key}`}
          aria-selected={index === active}
          aria-controls="washing-panel"
          tabIndex={index === active ? 0 : -1}
          onClick={event => select(index, event.detail === 0)}
          onKeyDown={onKeyDown}
        >{item.name}</button>)}
      </div>
    </div>
    <div id="washing-panel" role="tabpanel" aria-labelledby={`washing-tab-${selected.key}`} className="washing-layout motion-scene" data-playing={inView}>
      <div className="washing-film" ref={ref}>
        <svg className="washing-thread" viewBox="0 0 660 800" fill="none" aria-hidden="true"><path d="M12 200C122 102 489 7 602 191S547 648 378 720 18 633 61 456 564 262 639 524"/><path className="washing-thread-glint" d="M12 200C122 102 489 7 602 191S547 648 378 720 18 633 61 456 564 262 639 524"/></svg>
        <div className="washing-film-frame">
          <div className="washing-media" key={selected.key} data-instant={instant}>
            {selected.key === "ayakkabi"
              ? <ShopFilm/>
              : <Image unoptimized className="washing-still" src={`/images/services/hero-v2/${selected.key}.webp`} alt="" width={512} height={512} sizes="(max-width: 900px) 330px, 400px"/>}
          </div>
        </div>
        <svg className="washing-seal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#b7dff5" strokeWidth="2"/><path d="M50 16C52 39 61 48 84 50 61 52 52 61 50 84 48 61 39 52 16 50 39 48 48 39 50 16Z" fill="#258eed"/></svg>
      </div>
      <div className="washing-detail">
        {selected.key !== "ayakkabi" && <p className="washing-coming-soon">Yakında. Bu hizmet henüz siparişe açık değil.</p>}
        <ol className="washing-steps" key={selected.key} data-instant={instant}>
          {selected.steps.map((step, i) => <li key={step.title}>
            <span className="washing-number" aria-hidden="true">0{i + 1}</span>
            <div><h3>{step.title}</h3><p>{step.text}</p></div>
          </li>)}
        </ol>
        {selected.key === "ayakkabi" && <div className="washing-guide-links">
          <Link href="/rehber/ayakkabi-makinede-yikanir-mi">Ayakkabı makinede yıkanır mı?</Link>
          <Link href="/rehber/ayakkabi-kuru-temizlemeye-verilir-mi">Kuru temizlemeye verilir mi?</Link>
        </div>}
      </div>
    </div>
    {selected.key === "ayakkabi" && caseLink}
  </section>;
}
