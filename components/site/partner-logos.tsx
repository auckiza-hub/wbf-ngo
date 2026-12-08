"use client";

import logos from "@/lib/partner-logos.json";

export function PartnerLogos() {
  return (
    <section className="partner-directory supplied-partners section container" id="partner-logos" aria-labelledby="partners-title">
      <header className="partner-directory-heading">
        <p className="eyebrow">OUR PARTNERS</p>
        <h2 id="partners-title">Our CSR &amp; Government Partners</h2>
      </header>
      <ul className="partner-directory-grid" aria-label="All partner logos">
        {logos.map((logo) => (
          <li key={logo.src}>
            <figure>
              <div className="partner-directory-image">
                <img src={logo.src} alt={logo.name} width={logo.width} height={logo.height} loading="lazy" decoding="async" />
              </div>
              <figcaption>{logo.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
