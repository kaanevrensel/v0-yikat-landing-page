"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { CareGlyph, StorefrontArt } from "./brand-art";
import { MotionScene } from "./motion";
import { PartnerArt } from "./partner-art";
import { PartnerForm } from "./partner-form";
import { PartnerStreet } from "./partner-street";
import "./partners.css";

export function PartnersPage() {
  return (
    <main id="main" className="marketing-main centered-site partners">
      <section className="partner-workshop" aria-labelledby="partner-title">
        <div className="partner-pitch">
          <h1 id="partner-title">Dükkânını <span>Yıkat’a taşı.</span></h1>
          <p>Temizlik hizmetlerinle yeni müşterilere ulaş. Uygulamadan gelen siparişleri tek panelden yönet.</p>
          <a href="#basvuru" className="button workshop-apply">
            İş ortağı ol <ArrowDown size={20} aria-hidden="true" />
          </a>
        </div>
        <PartnerStreet />
      </section>
      <PartnerFlow />
      <div className="partner-contact">
        <div id="basvuru" className="partner-contact-inner">
          <PartnerForm />
          <PartnerQuestions />
        </div>
      </div>
    </main>
  );
}

const benefits = [
  {
    kind: "region",
    title: "Yeni müşterilerle tanış",
    description: "Bölgendeki müşteriler sunduğun hizmetleri uygulamada keşfetsin.",
  },
  {
    kind: "board",
    title: "İşlerin tek yerde",
    description: "Her siparişi gelişinden teslime kadar aynı panelden takip et.",
  },
  {
    kind: "rhythm",
    title: "Senin düzenine göre",
    description: "Hangi işleri üstlenebileceğini ve kapasiteni birlikte planlayalım.",
  },
] as const;

function PartnerFlow() {
  return (
    <section className="workshop-benefits" aria-labelledby="partner-benefits">
      <h2 id="partner-benefits" className="sr-only">Birlikte nasıl çalışabiliriz?</h2>
      <svg className="workshop-thread" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-10 112 C138 235 182 -20 349 90 S557 231 684 110 S895 24 1010 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10" />
      </svg>
      {benefits.map(({ kind, title, description }) => (
        <MotionScene key={kind} className="workshop-benefit">
          <PartnerArt kind={kind} />
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </MotionScene>
      ))}
    </section>
  );
}

const questions = [
  [
    "Kimler başvurabilir?",
    "Ayakkabı bakımı, kuru temizleme, çamaşır, ütü veya hacimli tekstil temizliği alanında hizmet veren işletmeler başvurabilir. Bölge, kapasite ve hizmet kalitesini birlikte değerlendiririz.",
  ],
  [
    "Başvuru yapınca hemen iş ortağı olur muyum?",
    "Başvurun önce değerlendirilir. Hizmet kapsamı ve çalışma koşullarında karşılıklı anlaşma sağlandıktan sonra başlangıç planlanır.",
  ],
  [
    "Komisyon ve ödeme koşulları nasıl belirleniyor?",
    "Ticari koşullar hizmetine ve çalışma modeline göre görüşmede netleştirilir. Başvuru yapmak ücret veya sözleşme yükümlülüğü oluşturmaz.",
  ],
  [
    "Siparişleri nasıl takip ederim?",
    "Kurulum tamamlandığında iş ortağı panelinden siparişlerini ve iş aşamalarını takip edebilirsin.",
  ],
];

function PartnerQuestions() {
  return (
    <section className="partner-questions" aria-labelledby="partner-questions">
      <StorefrontArt />
      <h2 id="partner-questions">Soruların varsa</h2>
      <div className="faq-list">
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <a
        className="button partner-question"
        href={siteConfig.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <CareGlyph kind="message" />
        WhatsApp’tan konuşalım
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </section>
  );
}
