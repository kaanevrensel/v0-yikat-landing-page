import { Logo } from "@/components/logo";
import { CareStar } from "./brand-art";
import { MotionScene } from "./motion";

/* A continuous view across the Bosphorus. The mobile crop moves the landmarks
   in towards the shop so they survive even in a narrow portrait viewport. */
export function PartnerStreet() {
  return (
    <MotionScene className="partner-street">
      <svg viewBox="0 0 1440 440" aria-hidden="true" focusable="false" fill="none">
        <defs>
          <linearGradient id="street-enamel" x2=".2" y2="1">
            <stop stopColor="#78d9ff" /><stop offset=".38" stopColor="#269aff" /><stop offset="1" stopColor="#0056c5" />
          </linearGradient>
          <linearGradient id="street-glass" x2=".34" y2="1">
            <stop stopColor="#053777"/><stop offset=".36" stopColor="#1f7ed5"/><stop offset=".94" stopColor="#8ce0ff"/>
          </linearGradient>
          <linearGradient id="street-pavement" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="326" y2="433">
            <stop stopColor="#fff"/><stop offset=".57" stopColor="#e1f5ff"/><stop offset="1" stopColor="var(--pavement)"/>
          </linearGradient>
          <linearGradient id="street-snow" x2=".35" y2="1">
            <stop stopColor="#fff"/><stop offset=".66" stopColor="#e1f5ff"/><stop offset="1" stopColor="#9dccec"/>
          </linearGradient>
          <linearGradient id="street-awning" x2="0" y2="1">
            <stop stopColor="#1378dc"/><stop offset=".57" stopColor="#329dff"/><stop offset=".64" stopColor="#42bdff"/>
            <stop offset=".68" stopColor="#2788f8"/><stop offset="1" stopColor="#0556bc"/>
          </linearGradient>
          <linearGradient id="street-stripe" x2="0" y2="1">
            <stop stopColor="#e4f6ff"/><stop offset=".57" stopColor="#fff"/><stop offset=".68" stopColor="#e1f4ff"/><stop offset="1" stopColor="#b7e1ff"/>
          </linearGradient>
          <radialGradient id="street-tree" cx=".28" cy=".16" r=".91">
            <stop stopColor="#8cf4c7"/><stop offset=".44" stopColor="#26b8ae"/><stop offset=".95" stopColor="#006a8a"/>
          </radialGradient>
          <pattern id="street-houses" width="240" height="120" patternUnits="userSpaceOnUse">
            <path fill="#b4e4ff" d="M0 34 27 9l33 25v86H0zm60 47 30-19 24 19v39H60zm54-37 39-26 39 26v76h-78zm78 22h48v54h-48Z"/>
            {[9,27,43,79,94,128,146,164,207,224].map(x => (
              <path key={x} d={`M${x} 89v8m0 8v8`} stroke="#f5fcff" strokeWidth="7"/>
            ))}
          </pattern>
          <g id="street-gull" stroke="white" strokeWidth="4" strokeLinecap="round">
            <path d="M-18-6Q-7-8 0 4 4-12 20-14" />
          </g>
        </defs>
        <Harbour />
        <path d="M-2200 391Q-240 391 0 363Q720 289 1440 363Q1680 391 3640 391V444H-2200Z" fill="url(#street-pavement)" />
        <path d="M-2200 393Q-240 393 0 365Q720 289 1440 365Q1680 393 3640 393" stroke="#fff" strokeWidth="7"/>
        <ellipse cx="737" cy="382" rx="330" ry="21" fill="#1965b9" opacity=".16"/>
        <ellipse cx="722" cy="376" rx="239" ry="17" fill="#155ead" opacity=".2"/>
        <Facade />
        <Tree x={478} />
        <Tree x={960} />
        <g transform="translate(876 284)"><Scooter /></g>
        <g className="street-shine">
          <CareStar x={506} y={70} radius={35} />
          <CareStar x={948} y={203} radius={19} />
          <CareStar x={973} y={184} radius={9} />
        </g>
      </svg>
    </MotionScene>
  );
}

function Harbour() {
  return (
    <g>
      <path d="M-2200 210Q-400 310 0 221Q150 155 390 238T804 187Q1215 308 1440 201Q1740 60 3640 190V344H-2200Z" fill="#b4e3fa" />
      <path d="M-2200 149h5840v122H-2200z" fill="url(#street-houses)" />
      <path d="M-2200 262Q-480 320 0 268q98-31 340-18t400 27q291-66 700-21q233 38 2200-4v97H-2200Z" fill="#72c7fa" />
      <g className="street-galata">
        <g transform="translate(256 104)">
          <rect x="-29" y="32" width="58" height="122" rx="6" fill="#e7f8ff" />
          <path d="M8 32h22v122H8z" fill="#aadfff"/>
          <path d="M-43 46h86l-10 14h-66z" fill="#54a7ea"/>
          <path d="M0-80v28" stroke="#317acd" strokeWidth="3" />
          <circle cy="-78" r="4" fill="#317acd"/>
          <path d="M0-66-42 12h84Z" fill="#348ddf"/>
          <path d="M0-66 16 12h26Z" fill="#196fcd"/>
          <rect x="-37" y="12" width="74" height="31" fill="white" />
          {[-26,-13,0,13,26].map(x=><rect key={x} x={x-4} y="20" width="8" height="26" rx="4" fill="#4c9adc"/>)}
          {[-16,0,16].map(x=><path key={x} d={`M${x} 84v11m0 18v11`} stroke="#62ace5" strokeWidth="8" strokeLinecap="round"/>)}
          <path d="M-45 11h90M-45 44h90" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
        </g>
      </g>
      <g className="street-bridge" stroke="#f0fbff">
        <path d="M926 246Q1130 203 1172 60Q1350 237 1630 61" strokeWidth="5"/>
        <path d="M1612 277V50h36v230m-36-202h36m-36 120h36" strokeWidth="10"/>
        <path d="M1154 277V50h36v230m-36-202h36m-36 120h36M907 249l1012-58" strokeWidth="10"/>
        {[110,147,178,199,214,228].map((y,i)=><path key={i} d={`M${1150-i*31} ${y}V${235+i*2}`} strokeWidth="3"/>)}
        {[80,102,120,133,142,147,149,148,144,137,128,117,103,87,70].map((y,i)=><path key={i} d={`M${1196+i*29} ${y}V${232-i*2}`} strokeWidth="3"/>)}
      </g>
      <g className="street-gulls">
        <use href="#street-gull" x="407" y="91" />
        <use href="#street-gull" transform="translate(354 144) scale(.65)"/>
        <use href="#street-gull" transform="translate(1050 71) rotate(17)"/>
        <use href="#street-gull" transform="translate(1012 42) scale(.6)"/>
      </g>
      <path d="M-2200 279h5840v122H-2200Z" fill="url(#street-enamel)"/>
      <path d="M0 285h175m28 19h128m8-15h167m404 9h108m65 10h184m76-20h100M32 323h112m1152 7h86" stroke="#d3f6ff" strokeLinecap="round" strokeWidth="4"/>
      <g className="street-ferry">
        <path d="M94 232h12v41H94zm58 0h12v41h-12z" fill="#0654aa"/>
        <path d="M40 283v-19h32v-16h116v16h31v19Z" fill="white"/>
        <path d="M17 279h221l-27 19H47Z" fill="#1268bd"/>
        <path d="M59 271h142M82 258h94" stroke="#479cdf" strokeWidth="6" strokeDasharray="10 5"/>
        <path d="M31 299h186M0 306h104" stroke="#e5fcff" strokeWidth="4" strokeLinecap="round"/>
      </g>
    </g>
  );
}

function Facade() {
  return (
    <g>
      <rect x="519" y="52" width="402" height="318" rx="16" fill="url(#street-snow)" stroke="#fff" strokeWidth="6" />
      <rect x="533" y="128" width="374" height="216" rx="9" fill="url(#street-glass)" stroke="#1984df" strokeWidth="5"/>
      <rect x="538" y="313" width="364" height="24" rx="3" fill="#e1f4ff"/>
      <g transform="translate(541 207)"><Washer/></g>
      <g transform="translate(607 207)"><Washer/></g>
      <path d="M539 310h138v14H539z" fill="url(#street-snow)"/>
      <image href="/images/services/hero-v2/dry-cleaning.webp" x="761" y="175" width="137" height="137"/>
      <path d="M774 178h117" stroke="#e2f5ff" strokeWidth="4" strokeLinecap="round"/>
      <path d="M531 169h370v18H531z" fill="#104891" opacity=".2"/>
      <rect x="671" y="150" width="98" height="215" rx="4" fill="url(#street-enamel)" stroke="#fff" strokeWidth="7"/>
      <rect x="677" y="160" width="86" height="191" fill="url(#street-glass)"/>
      <path d="M679 196l81 122v23l-81-123zm98-9 123 136v12h-13L774 207z" fill="#fff" opacity=".17"/>
      <path d="M753 266v26" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>
      <path d="M720 192l-33 41h66Z" stroke="white" strokeWidth="2"/>
      <g transform="rotate(-6 720 231)">
        <rect x="684" y="218" width="72" height="33" rx="7" fill="white"/>
        <text x="720" y="240" textAnchor="middle" fontWeight="750" fontSize="19" fill="#0756b3">Açık</text>
      </g>
      <rect x="497" y="359" width="446" height="23" rx="11.5" fill="url(#street-snow)" stroke="#edfaff" strokeWidth="3" />
      <rect x="526" y="49" width="390" height="62" rx="12" fill="#176ac9"/>
      <path d="M527 121h386l21 38q0 21-16 21H522q-16 0-16-21Z" fill="#074997" opacity=".38"/>
      {Array.from({length:11},(_,i)=>(
        <path key={i} d={`M${527.5+35*i} 93h35l${(i-4.5)*5} 48v11c0 27-40 27-40 0v-11Z`}
          fill={i%2 ? "url(#street-stripe)" : "url(#street-awning)"} />
      ))}
      <rect x="516" y="20" width="408" height="79" rx="17" fill="url(#street-enamel)" stroke="#f1fbff" strokeWidth="5" />
      <path d="M535 29h371" stroke="#a3e6ff" strokeWidth="3" strokeLinecap="round"/>
      <g transform="translate(664 30)" color="white"><Logo width={112}/></g>
      <CareStar x={563} y={60} radius={14} />
      <CareStar x={877} y={60} radius={14} />
    </g>
  );
}

function Washer() {
  return (
    <g>
      <rect width="62" height="104" rx="7" fill="url(#street-snow)" />
      <rect x="6" y="10" width="18" height="6" rx="3" fill="#8db8e3"/>
      <circle cx="49" cy="13" r="5" fill="#248af5"/>
      <circle cx="31" cy="57" r="24" stroke="white" strokeWidth="5" fill="url(#street-glass)"/>
      <g className="street-drum">
        <path d="M11 57Q21 44 32 57T51 57A20 20 0 1 1 11 57" fill="#d1f5ff"/>
        <circle cx="29" cy="46" r="4" fill="white"/>
      </g>
      <path d="M10 93h42" stroke="#78b4df" strokeLinecap="round" strokeWidth="3"/>
    </g>
  );
}

function Tree({ x }: {x: number}) {
  return (
    <g transform={`translate(${x} 277)`}>
      <ellipse cx="5" cy="98" rx="44" ry="7" fill="#165482" opacity=".22"/>
      <path d="M0 11v54" stroke="#005876" strokeWidth="11"/>
      <ellipse cy="-28" rx="37" ry="65" fill="url(#street-tree)"/>
      <path d="M-31 58h62l-9 37h-44Z" fill="url(#street-enamel)"/>
      <rect x="-36" y="48" width="72" height="15" rx="7" fill="url(#street-snow)"/>
    </g>
  );
}

function Scooter() {
  return (
    <g className="street-scooter">
      <ellipse cx="54" cy="120" rx="115" ry="8" fill="#01497c" opacity=".26"/>
      {[0,112].map(x=><g key={x}>
        <circle cx={x} cy="99" r="23" fill="#052f61"/>
        <circle cx={x} cy="99" r="13" fill="#a5cff1"/>
        <circle cx={x} cy="99" r="7" fill="#478fce"/>
      </g>)}
      <path d="M-34 91q4-29 32-34h41l8 29h23q22-27-1-56l19-5 24 60H93L79 99H21l-2-7Z" fill="url(#street-enamel)" stroke="#0c5baf" strokeWidth="3"/>
      <path d="M87 88q24-22 51 0" stroke="#fff" strokeWidth="10" strokeLinecap="round"/>
      <rect x="-21" y="45" width="67" height="14" rx="7" fill="#05376a"/>
      <path d="M57 27h30l-5-19" stroke="#07396a" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="82" cy="8" r="9" fill="#a5d8ff" stroke="white" strokeWidth="3"/>
      <rect x="71" y="18" width="28" height="18" rx="8" fill="#2a95f5"/>
      <circle cx="98" cy="27" r="8" fill="#fff"/>
      <rect x="-46" y="-8" width="60" height="55" rx="8" fill="url(#street-enamel)" stroke="white" strokeWidth="3"/>
      <CareStar x={-16} y={19} radius={16}/>
      <path d="M-18 79q4-7 20-7h15" stroke="#c7efff" strokeWidth="4" strokeLinecap="round"/>
    </g>
  );
}
