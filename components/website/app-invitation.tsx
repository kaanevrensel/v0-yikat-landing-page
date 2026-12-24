"use client";

import Link from "@/components/site-link";
import { GuestScreen } from "./phone";
import { ArrowRight } from "lucide-react";

import { CareObject } from "./care-objects";
import { MotionScene } from "./motion";

/** The published app screen in a blue care pocket. */
export function AppInvitation() {
  return <section className="app-invitation" aria-labelledby="app-invitation-title">
    <MotionScene className="app-pocket-scene">
      <div className="app-pocket-circles" aria-hidden="true"><i/><i/></div>
      <div className="app-pocket-phone"><GuestScreen className="app-product-screen" /></div>
      <div className="app-pocket-camera"><CareObject kind="camera"/></div>
      <div className="app-pocket-front" aria-hidden="true"><span/><span/></div>
      <div className="app-pocket-action">
        <h2 id="app-invitation-title">Fotoğrafını çek.<br/>Fiyatı gör.</h2>
        <p>Ayakkabının türünü ve fiyatını kontrol et, siparişini uygulamadan takip et.</p>
        <Link className="object-discover" href="/urun" prefetch="auto">Uygulamayı keşfet <ArrowRight size={20} aria-hidden="true"/></Link>
      </div>
    </MotionScene>
  </section>;
}
