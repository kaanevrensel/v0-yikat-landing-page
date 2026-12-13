import { CareStar } from "./brand-art";

/** A small, decorative paper model of the İstanbul waterfront behind the tracking dial. */
export function ProductShore() {
  return (
    <svg viewBox="0 0 576 250" preserveAspectRatio="none" className="product-shore" aria-hidden="true" focusable="false" fill="none">
      <circle cx="481" cy="92" r="50" fill="white" fillOpacity=".66" />
      <path d="M0 167q64-72 162-22t214-8q85-37 200-4v70H0Z" fill="#8fd3ff" />
      <path d="M0 178q42-19 123-9t163-4q97-30 208-3t82-16v65H0Z" fill="#61b8f3" />
      <path d="M0 119h20v-12h17v47h11v-31h14v-14h16v49h19v-25h27v-18h24v42h15v-10h17v20h25v45H0ZM400 210v-55h24v-28h24v-13h24v38h27v-23h31v-29h17v11h29v99Z" fill="#3b9ce9" />
      <g stroke="#f5fcff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 192v-98l-7-6V77h5v-8h45v8h5v11l-7 6v98" fill="#87cbfd" />
        <path d="M39 67 66 19l28 48ZM66 19V10M43 83h46" fill="#1673cd" />
        <path d="M54 118v-9q4-9 7 0v9m11 0v-9q4-9 7 0v9M54 143v-9q4-9 7 0v9m11 0v-9q4-9 7 0v9" />
      </g>
      <path d="M378 148q79-26 112-76 42 58 106 46" stroke="#eefbff" strokeWidth="3" />
      <path d="M490 48v149m-9-130v131m0-128h9M362 157l226-18" stroke="#edfaff" strokeWidth="5" />
      {[406, 422, 438, 454, 470, 508, 524, 540, 556].map((x, i) =>
        <path key={x} d={`M${x} ${[137,129,120,109,94,95,109,116,119][i]}V${Math.round(157 - 18 * (x - 362) / 226)}`} stroke="#edfaff" strokeWidth="2" />
      )}
      <path d="M0 175q78 11 158 5t203-5q111 8 215-3v78H0Z" fill="#4cb4f5" />
      <path d="M0 191q107-5 225 3t351-1v57H0Z" fill="#228dee" />
      <g className="product-ferry" strokeLinejoin="round">
        <path d="M0 181h94l-13 11H11Z" fill="#0f5ebd" />
        <path d="M10 181v-12h69v12m-55-12v-11h39v11" fill="#fff" />
        <path d="M39 158v-9h9v9" fill="#1560ae" />
        <path d="M19 175h58m-45-12h28" stroke="#2e88d3" strokeWidth="5" strokeDasharray="6 4" />
        <path d="M-13 194H86m-87 5h46" stroke="#e9f7ff" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M0 216q64-10 148 0t215-1q108-10 213 2v33H0Z" fill="#146fd1" />
      <path d="M6 207h56m-28 15h85m343-20h57m-32 17h55M161 87q8-9 15 0 7-12 14-9m-76-44q9-8 13 0 5-9 12-8" stroke="#f7fcff" strokeWidth="3" strokeLinecap="round" />
      <CareStar x={409} y={55} radius={10} />
      <CareStar x={427} y={35} radius={6} />
    </svg>
  );
}
