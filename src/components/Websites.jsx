import { useEffect, useId, useMemo, useRef, useState } from "react";
import WebsitesQuoteForm from "./WebsitesQuoteForm";
import Testimonials from "./Testimonials";
import { useLanguage } from "../context/LanguageContext";
import { projects } from "../data/projectsData";
import { SHOW_PRICING_TIERS, testimonials, websitesPlaceholders } from "../data/websitesContent";
import { getWebsitesCopy } from "../data/websitesCopy";
import { siteMetadata } from "../siteMetadata";
import chicanaImage from "../assets/chicana2.webp";
import roseAutoImage from "../assets/roseauto.webp";
import tacoGarageImage from "../assets/taco-garage.webp";
import alejandroPortrait from "../assets/headshot-2026.png";

const proofFirst = [
  "The Taco Garage",
  "Axe Thro Co",
  "GOLD Events",
  "Chicana Hummingbird",
  "Geodesic Brasil Website",
];
const proofSkip = new Set(["Weather App", "To Do App", "Rose Auto Service", "Portfolio Website"]);

const proofProjects = projects
  .filter((project) => project.category === "built" && !proofSkip.has(project.title))
  .slice()
  .sort((a, b) => {
    const aRank = proofFirst.indexOf(a.title);
    const bRank = proofFirst.indexOf(b.title);
    const aFirst = aRank !== -1;
    const bFirst = bRank !== -1;
    if (aFirst !== bFirst) return aFirst ? -1 : 1;
    if (aFirst && bFirst) return aRank - bRank;
    return b.id - a.id;
  })
  .map((project) => ({
    title: project.title,
    tag: project.title,
    text: project.description,
    image: project.image,
    alt: `Homepage of ${project.title}`,
    href: project.website,
    isConcept: Boolean(project.isConcept),
  }));

const heroShots = [
  {
    image: chicanaImage,
    alt: "Chicana Hummingbird website",
    url: "chicanahummingbird.com",
  },
  {
    image: roseAutoImage,
    alt: "Rose Auto Service website",
    url: "roseautoservice.com",
  },
  {
    image: tacoGarageImage,
    alt: "The Taco Garage website",
    url: "thetacogarage.com",
  },
];

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function priceParts(price) {
  const from = price.startsWith("From ");
  return {
    from,
    amount: price.replace(/^From\s/, ""),
  };
}

const Websites = () => {
  const [swapIndex, setSwapIndex] = useState(0);
  const [shotIndex, setShotIndex] = useState(0);
  const [compareX, setCompareX] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [railProgress, setRailProgress] = useState(0);
  const [qaCount, setQaCount] = useState(10);
  const [releaseCount, setReleaseCount] = useState(100);
  const [openFaq, setOpenFaq] = useState(0);

  const compareRef = useRef(null);
  const stepsRef = useRef(null);
  const statsRef = useRef(null);
  const stageRef = useRef(null);
  const browserRef = useRef(null);
  const blobRef = useRef(null);
  const heroRef = useRef(null);
  const draggingRef = useRef(false);
  const faqId = useId();
  const { lang } = useLanguage();
  const copy = useMemo(() => getWebsitesCopy(lang), [lang]);
  const packages = copy.packages;
  const steps = copy.steps;
  const audiences = copy.audiences;
  const faqs = copy.faqs;
  useEffect(() => {
    const previousTitle = document.title;
    document.title = copy.seoTitle;

    let description = document.querySelector('meta[name="description"]');
    const created = !description;
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    const previousDescription = description.getAttribute("content");
    description.setAttribute("content", copy.seoDescription);

    return () => {
      document.title = previousTitle;
      if (created) {
        description.remove();
      } else if (previousDescription != null) {
        description.setAttribute("content", previousDescription);
      }
    };
  }, [copy.seoTitle, copy.seoDescription]);

  useEffect(() => {
    setSwapIndex(0);
  }, [lang]);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = window.setInterval(() => {
      setSwapIndex((i) => (i + 1) % copy.phrases.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [copy.phrases.length]);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = window.setInterval(() => {
      setShotIndex((i) => (i + 1) % heroShots.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const updateRail = () => {
      const stepsEl = stepsRef.current;
      if (!stepsEl) return;
      const r = stepsEl.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.75 - r.top) / (r.height + window.innerHeight * 0.2)));
      setRailProgress(p);
    };
    updateRail();
    window.addEventListener("scroll", updateRail, { passive: true });
    window.addEventListener("resize", updateRail);
    return () => {
      window.removeEventListener("scroll", updateRail);
      window.removeEventListener("resize", updateRail);
    };
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        if (prefersReducedMotion()) return;
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          const eased = 1 - (1 - k) ** 3;
          setQaCount(Math.round(10 * eased));
          setReleaseCount(Math.round(100 * eased));
          if (k < 1) requestAnimationFrame(tick);
        };
        setQaCount(0);
        setReleaseCount(0);
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const cmp = compareRef.current;
    if (!cmp || prefersReducedMotion()) return undefined;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || draggingRef.current) return;
        io.disconnect();
        let t = 0;
        const animate = () => {
          if (cancelled || draggingRef.current) return;
          t += 0.02;
          const x = 50 + Math.sin(t * 3) * 22 * Math.max(0, 1 - t / 2.2);
          setCompareX(x);
          if (t < 2.2) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      },
      { threshold: 0.55 },
    );
    io.observe(cmp);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const setCompareFromClientX = (clientX) => {
    const cmp = compareRef.current;
    if (!cmp) return;
    const r = cmp.getBoundingClientRect();
    const next = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    setCompareX(next);
  };

  const onComparePointerDown = (event) => {
    draggingRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    setCompareFromClientX(event.clientX);
  };

  const onComparePointerMove = (event) => {
    if (!draggingRef.current) return;
    setCompareFromClientX(event.clientX);
  };

  const onComparePointerUp = () => {
    draggingRef.current = false;
    setDragging(false);
  };

  const onHeroMouseMove = (event) => {
    if (prefersReducedMotion()) return;
    const hero = heroRef.current;
    const blob = blobRef.current;
    const stage = stageRef.current;
    const browser = browserRef.current;
    if (!hero || !blob || !stage || !browser) return;
    const r = hero.getBoundingClientRect();
    blob.style.transform = `translate(${event.clientX - r.left - 160}px, ${event.clientY - r.top - 160}px)`;
    const s = stage.getBoundingClientRect();
    const x = (event.clientX - s.left) / s.width - 0.5;
    const y = (event.clientY - s.top) / s.height - 0.5;
    browser.style.transform = `rotateY(${x * 14 - 4}deg) rotateX(${-y * 10 + 3}deg)`;
  };

  const onHeroMouseLeave = () => {
    if (browserRef.current) browserRef.current.style.transform = "";
  };

  const nudgeCompare = (delta) => {
    setCompareX((value) => Math.max(0, Math.min(100, value + delta)));
  };

  const onCompareKeyDown = (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      nudgeCompare(-5);
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      nudgeCompare(5);
    } else if (event.key === "Home") {
      event.preventDefault();
      setCompareX(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setCompareX(100);
    }
  };

  const shot = heroShots[shotIndex];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        name: "Alex Curiel",
        url: `${siteMetadata.siteUrl}/websites`,
        founder: { "@type": "Person", name: "Alejandro Curiel" },
        areaServed: "San Diego",
        availableLanguage: ["en", "es", "pt"],
        makesOffer: {
          "@type": "Offer",
          priceSpecification: {
            "@type": "PriceSpecification",
            minPrice: 900,
            maxPrice: 3400,
            priceCurrency: "USD",
          },
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <div className="websites">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header
        className="ws-hero"
        ref={heroRef}
        onMouseMove={onHeroMouseMove}
        onMouseLeave={onHeroMouseLeave}
        aria-labelledby="websites-heading"
      >
        <div className="ws-blob ws-blob-a" aria-hidden="true" />
        <div className="ws-blob ws-blob-b" aria-hidden="true" />
        <div className="ws-blob ws-blob-c" ref={blobRef} aria-hidden="true" />
        <div className="container ws-hero-grid">
          <div className="ws-hero-copy">
            <div className="ws-meta">
              <span className="ws-pill">
                <i className="ws-dot" aria-hidden="true" />
                {copy.pillStatus}
              </span>
              <span className="ws-pill">{copy.pillLang}</span>
            </div>
            <h1 id="websites-heading" className="ws-disp">
              {copy.heroLines.map((line) => (
                <span className="ws-line" key={line}>
                  <span>{line}</span>
                </span>
              ))}
              <span className="ws-line">
                <span className="ws-swap" aria-live="polite">
                  {copy.phrases.map((phrase, i) => (
                    <span
                      key={phrase}
                      className={
                        i === swapIndex ? "" : i === (swapIndex + copy.phrases.length - 1) % copy.phrases.length ? "out" : "in"
                      }
                      aria-hidden={i !== swapIndex}
                    >
                      {phrase}
                    </span>
                  ))}
                </span>
              </span>
            </h1>
            <p className="ws-lede">{copy.lede}</p>
            <div className="ws-actions">
              <a className="ws-btn" href="#quote">
                <span>{copy.quoteCta}</span>
                <span className="ws-arr" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="ws-ghost" href="#process">
                {copy.seePricing}
              </a>
            </div>
            <p className="ws-fine">{copy.fine}</p>
          </div>

          <div className="ws-stage" ref={stageRef}>
            <div className="ws-browser" ref={browserRef}>
              <div className="ws-chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <div className="ws-url">
                  <b>●</b>
                  <span>{shot.url}</span>
                </div>
              </div>
              <div className="ws-shot">
                {heroShots.map((item, i) => (
                  <img
                    key={item.url}
                    src={item.image}
                    alt={item.alt}
                    className={i === shotIndex ? "on" : undefined}
                    width={1200}
                    height={650}
                    decoding="async"
                    fetchpriority={i === 0 ? "high" : "low"}
                  />
                ))}
              </div>
            </div>
            <div className="ws-float ws-f1">
              <span className="ws-ic" aria-hidden="true">98</span>
              <div>
                {copy.floatFast}
                <small className="sr-only">{copy.floatFastSmall}</small>
              </div>
            </div>
            <div className="ws-float ws-f2">
              <span className="ws-ic" aria-hidden="true">A11y</span>
              <div>
                {copy.floatA11y}
                <small className="sr-only">{copy.floatA11ySmall}</small>
              </div>
            </div>
            <div className="ws-float ws-f3">
              <span className="ws-ic" aria-hidden="true">G</span>
              <div>
                {copy.floatGoogle}
                <small className="sr-only">{copy.floatGoogleSmall}</small>
              </div>
            </div>
            <p className="ws-caption">
              <span>
                {String(shotIndex + 1).padStart(2, "0")} / 03 — {copy.shotCaption}
              </span>
              <span className="ws-bar" aria-hidden="true">
                <i />
              </span>
            </p>
          </div>
        </div>
      </header>

      <section className="ws-s" aria-labelledby="who-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.whoEyebrow} />
              <h2 id="who-heading" className="ws-disp">
                {copy.whoHeading}
              </h2>
            </div>
            <p>{copy.whoLede}</p>
          </div>
          <ul className="ws-who reveal">
            {audiences.map((item, index) => (
              <li key={item.title} className="ws-who-row">
                <span className="ws-n">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="ws-go" aria-hidden="true">
                  →
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ws-s ws-s-tight" aria-labelledby="compare-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.compareEyebrow} />
              <h2 id="compare-heading" className="ws-disp">
                {copy.compareHeading}
              </h2>
            </div>
            <p>{copy.compareLede}</p>
          </div>
          <div
            className="ws-compare reveal"
            id="compare"
            ref={compareRef}
            style={{ "--x": `${compareX}%` }}
            onPointerDown={onComparePointerDown}
            onPointerMove={onComparePointerMove}
            onPointerUp={onComparePointerUp}
            onPointerCancel={onComparePointerUp}
          >
            <div className="ws-pane ws-before">
              <div className="ws-fb">
                <div className="ws-fb-hd">
                  <div className="ws-fb-av" />
                  <div>
                    <div className="ws-fb-nm">{copy.fbName}</div>
                    <div className="ws-fb-tm">{copy.fbTime}</div>
                  </div>
                </div>
                <div>{copy.fbPost}</div>
                <div className="ws-fb-ph" />
                <div className="ws-fb-cm">
                  {copy.fbComments.map((comment) => (
                    <div key={comment}>{comment}</div>
                  ))}
                </div>
              </div>
            </div>
            <div className="ws-pane ws-after">
              <div className="ws-site-mock">
                <div className="ws-sn">
                  <b>{copy.fbName}</b>
                  <span>{copy.mockNav}</span>
                </div>
                <p className="ws-mock-heading">{copy.mockHeading}</p>
                <div className="ws-row">
                  {copy.mockActions.map((action) => (
                    <span key={action}>{action}</span>
                  ))}
                </div>
                <div className="ws-info">
                  <div>
                    <small>{copy.mockHoursLabel}</small>
                    {copy.mockHours}
                  </div>
                  <div>
                    <small>{copy.mockWhereLabel}</small>
                    {copy.mockWhere}
                  </div>
                  <div>
                    <small>{copy.mockPriceLabel}</small>
                    {copy.mockPrice}
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="ws-handle"
              role="slider"
              aria-label={copy.sliderLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(compareX)}
              aria-valuetext={`${Math.round(compareX)} ${copy.compareValue}`}
              onKeyDown={onCompareKeyDown}
            />
            <span className="ws-tag ws-tag-l">{copy.tagBefore}</span>
            <span className="ws-tag ws-tag-r">{copy.tagAfter}</span>
          </div>
          <div className="ws-cmp-notes reveal">
            <div>
              <b>{copy.noteBeforeTitle}</b>
              {copy.noteBefore}
            </div>
            <div>
              <b>{copy.noteAfterTitle}</b>
              {copy.noteAfter}
            </div>
          </div>
          {dragging ? <span className="sr-only">{copy.sliderActive}</span> : null}
        </div>
      </section>

      <section className="ws-s ws-s-tight" id="pricing" aria-labelledby="packages-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.priceEyebrow} />
              <h2 id="packages-heading" className="ws-disp">
                {copy.priceHeading}
              </h2>
            </div>
            {SHOW_PRICING_TIERS ? <p>{copy.priceLede}</p> : null}
          </div>
          {SHOW_PRICING_TIERS ? (
          <div className="ws-plans">
            {packages.map((pkg) => {
              const { from, amount } = priceParts(pkg.price);
              return (
                <article key={pkg.id} className={`ws-plan reveal${pkg.featured ? " feat" : ""}`}>
                  <div className="ws-kind">
                    <span>{pkg.name}</span>
                    {pkg.badge ? <span className="ws-badge">{pkg.badge}</span> : null}
                    {pkg.optionalLabel ? <span>{pkg.optionalLabel}</span> : null}
                  </div>
                  <p className="ws-price">
                    {from ? <span className="ws-from">{copy.from}</span> : null}
                    <span className="ws-amount">{amount}</span>
                    {pkg.interval ? <small>{pkg.interval}</small> : null}
                  </p>
                  <p className="ws-timeline">{pkg.timeline}</p>
                  {pkg.optionalNote ? <p className="ws-opt">{pkg.optionalNote}</p> : null}
                  <p className="ws-desc">{pkg.summary}</p>
                  <ul>
                    {pkg.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <a className="ws-cta" href="#quote">
                    {pkg.cta} <span aria-hidden="true">→</span>
                  </a>
                </article>
              );
            })}
          </div>
          ) : (
            <div className="ws-range reveal">
              <p>{copy.priceLede}</p>
              <p>{copy.priceCare}</p>
              <a className="ws-btn" href="#quote">
                <span>{copy.quoteCta}</span>
                <span className="ws-arr" aria-hidden="true">→</span>
              </a>
            </div>
          )}
          {SHOW_PRICING_TIERS ? <p className="ws-fineprint">{copy.fineprint}</p> : null}
        </div>
      </section>

      <section className="ws-s ws-about" aria-labelledby="why-heading">
        <div className="container ws-about-grid">
          <div className="reveal">
            <Eyebrow text={copy.aboutEyebrow} className="ws-eyebrow-on-dark" />
            <h2 id="why-heading" className="ws-disp">
              {copy.aboutHeading}
              <span className="ws-em">.</span>
            </h2>
            <p>{copy.aboutBody}</p>
            <div className="ws-stats" ref={statsRef}>
              <div>
                <b>
                  <span className="sr-only">10+</span>
                  <span aria-hidden="true">{qaCount}+</span>
                </b>
                <span>{copy.statYears}</span>
              </div>
              <div>
                <b>
                  <span className="sr-only">100+</span>
                  <span aria-hidden="true">{releaseCount}+</span>
                </b>
                <span>{copy.statReleases}</span>
              </div>
              <div>
                <b>CPACC</b>
                <span>{copy.statCertified}</span>
              </div>
            </div>
          </div>
          <div className="ws-pwrap reveal">
            <svg className="ws-ring" viewBox="0 0 160 160" aria-hidden="true">
              <defs>
                <path id="ws-ring-path" d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
              </defs>
              <text>
                <textPath href="#ws-ring-path">{copy.ring}</textPath>
              </text>
            </svg>
            <figure className="ws-portrait">
              <img
                src={alejandroPortrait}
                alt={websitesPlaceholders.portraitAlt}
                width={480}
                height={600}
                loading="lazy"
                decoding="async"
              />
              <figcaption className="ws-lab">
                <span>Alejandro Curiel</span>
                <span>{copy.location}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="ws-s" id="process" aria-labelledby="process-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.processEyebrow} />
              <h2 id="process-heading" className="ws-disp">
                {copy.processHeading}
              </h2>
            </div>
            <p>{copy.processLede}</p>
          </div>
          <div className="ws-steps" ref={stepsRef}>
            <div className="ws-rail" aria-hidden="true">
              <i style={{ transform: `scaleX(${railProgress})` }} />
            </div>
            <ol className="ws-steps-list">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className={`ws-step${railProgress >= index / steps.length + 0.05 ? " lit" : ""}`}
                >
                  <span className="ws-n">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="ws-s ws-work" id="proof" aria-labelledby="proof-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.proofEyebrow} />
              <h2 id="proof-heading" className="ws-disp">
                {copy.proofHeading}
              </h2>
            </div>
            <p>{copy.proofLede}</p>
          </div>
          <ul className="ws-proj">
            {proofProjects.map((project) => (
              <li key={project.title}>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ws-card reveal"
                  aria-label={copy.visitAria.replace("{title}", project.title)}
                >
                  <div className="ws-im">
                    <img
                      src={project.image}
                      alt={project.alt}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                    />
                    {project.isConcept ? <span className="ws-concept">{copy.concept}</span> : null}
                    <span className="ws-view">
                      <span className="sr-only">{copy.visitAria.replace("{title}", project.title)}</span>
                      <span aria-hidden="true">
                        {copy.visit} <span aria-hidden="true">↗</span>
                      </span>
                    </span>
                  </div>
                  <div className="ws-bd">
                    <span className="ws-t">{copy.tags[project.title] ?? project.tag}</span>
                    <h3>{project.title}</h3>
                    <p>{project.text}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ws-s" aria-labelledby="testimonials-heading">
        <div className="container">
          <div className="ws-head reveal">
            <div>
              <Eyebrow text={copy.clientsEyebrow} />
              <h2 id="testimonials-heading" className="ws-disp">
                {copy.clientsHeading}
              </h2>
            </div>
            <p>{copy.clientsIntro}</p>
          </div>
          <ul className="ws-testimonials">
            {copy.clients.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ws-testimonial reveal"
                  aria-label={copy.visitAria.replace("{title}", item.name)}
                >
                  <p>{item.text}</p>
                  <span className="ws-testimonial-foot">
                    <span className="ws-testimonial-mark" aria-hidden="true">
                      {item.mark}
                    </span>
                    <span className="ws-testimonial-meta">
                      <span className="ws-testimonial-name">{item.name}</span>
                      <span className="ws-testimonial-biz">{item.business}</span>
                    </span>
                    <span className="ws-testimonial-open">
                      <span className="sr-only">{copy.visitAria.replace("{title}", item.name)}</span>
                      <span aria-hidden="true">
                        {copy.visit} <span aria-hidden="true">↗</span>
                      </span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials items={testimonials} heading={copy.quotesHeading} />

      <section className="ws-s" id="faq" aria-labelledby="faq-heading">
        <div className="container ws-faq-grid">
          <div>
            <Eyebrow text={copy.faqEyebrow} />
            <h2 id="faq-heading" className="ws-disp">
              {copy.faqHeading}
            </h2>
          </div>
          <div className="ws-faq reveal">
            {faqs.map((item, index) => {
              const panelId = `${faqId}-${index}`;
              const expanded = openFaq === index;
              return (
                <div key={item.question} className="ws-faq-item">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(expanded ? -1 : index)}
                    >
                      {item.question}
                      <span className="ws-pm" aria-hidden="true">
                        {expanded ? "–" : "+"}
                      </span>
                    </button>
                  </h3>
                  <div className="ws-ans" id={panelId} hidden={!expanded}>
                    <p>{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ws-s ws-contact" id="quote" aria-labelledby="quote-heading">
        <div className="ws-blob ws-blob-a ws-blob-contact" aria-hidden="true" />
        <div className="container ws-contact-grid">
          <div className="reveal">
            <Eyebrow text={copy.quoteEyebrow} />
            <h2 id="quote-heading" className="ws-disp">
              {copy.quoteHeading}
            </h2>
            <p className="ws-lede">{copy.quoteLede}</p>
            <ul className="ws-direct">
              <li>
                <a href="mailto:info@alexcuriel.com">
                  <span>
                    <small>{copy.emailLabel}</small>
                    info@alexcuriel.com
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/16197938464"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    <small>{copy.whatsappLabel}</small>
                    WhatsApp
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>
          <WebsitesQuoteForm copy={copy.form} />
        </div>
      </section>
    </div>
  );
};

function Eyebrow({ text, className = "" }) {
  const match = /^(\d+\s*\/\s*)([\s\S]*)$/.exec(text);
  return (
    <p className={`ws-eyebrow${className ? ` ${className}` : ""}`}>
      {match ? <span aria-hidden="true">{match[1]}</span> : null}
      {match ? match[2] : text}
    </p>
  );
}

export default Websites;
