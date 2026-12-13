import Image from "next/image";

export function GuestScreen({ className }: { className: string }) {
  return <Image unoptimized loading={className === "phone-guest" ? "eager" : "lazy"} className={className} src="/images/app/guest-home.png"
    alt="Yıkat ana ekranında Ayakkabı Yıkama, Fiyatlar ve Bize sor seçenekleri"
    width={780} height={1688} />;
}

// The guest view is captured on the public web app. The other views render the
// released app components with demo data and the site's published Chelsea boot.
const samples = {
  photos: { label: "Çiftinin hikâyesi", alt: "İlk fotoğrafın ve henüz eklenmemiş giriş ve bitiş fotoğraflarının yerleri" },
  plan: { label: "Alım & teslim", alt: "Hazır olan çiftin için teslimat günü ve saat aralığı seçimi" },
  track: { label: "Teslime hazır", alt: "Siparişin aşamaları, teslimat zamanı seçimi ve çiftinin üç fotoğrafı" },
};
export type PhoneMode = "home" | keyof typeof samples;

export function PhonePreview({ mode = "home" }: { mode?: PhoneMode }) {
  return (
    <div className="phone-device">
      {mode === "home" ? <GuestScreen className="phone-guest" /> : <>
        <span className="sr-only">{samples[mode].label}</span>
        <Image key={mode} src={`/images/app/example-${mode}.png`} width={780} height={1688}
          className="phone-guest" loading="eager" unoptimized alt={samples[mode].alt} />
      </>}
    </div>
  );
}
