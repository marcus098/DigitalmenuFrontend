import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import './landing.css';
import { SiteFooter, SiteHeader } from './SiteChrome';
import { SEO_PAGES, SITE_URL, faqJsonLd, productJsonLd, useSeoHead } from './seo';
import { SEO_PAGE_DATA } from './seoPages';
import { homePath, useLang } from './lang';

const UI = {
    it: { skip: 'Vai al contenuto', crumbs: 'Percorso', demo: 'Richiedi una demo', allPrices: 'Vedi tutti i prezzi', prices: 'Tutti i prezzi', faq: 'Domande frequenti', missing: 'Non trovi la tua?', write: 'Scrivici', more: 'Scopri anche', all: 'Tutto DineUp', cta: 'Vuoi vederlo nel tuo locale?', points: ['Demo di venti minuti nel tuo locale', 'Ti aiutiamo a caricare il menu', 'Nessuna commissione sugli ordini'] },
    en: { skip: 'Skip to content', crumbs: 'Breadcrumb', demo: 'Book a demo', allPrices: 'See all prices', prices: 'All prices', faq: 'Frequently asked questions', missing: 'Can’t find yours?', write: 'Write to us', more: 'See also', all: 'All of DineUp', cta: 'Want to see it in your venue?', points: ['A twenty-minute demo', 'We help you upload your menu', 'No commission on orders'] },
} as const;

/**
 * Pagina dedicata del sito vetrina (menu digitale, ordini al tavolo, gestionale): H1 con la
 * parola chiave, testo visibile, passi, funzioni, prezzo, FAQ con dati strutturati e link
 * alle altre pagine. I contenuti sono in seoPages.ts.
 */
const SeoPage: React.FC = () => {
    const { pathname } = useLocation();
    const lang = useLang();
    const ui = UI[lang];
    const home = homePath(lang);
    const page = SEO_PAGE_DATA.find(p => p.path === pathname.replace(/\/+$/, ''))
        ?? SEO_PAGE_DATA.find(p => p.lang === lang) ?? SEO_PAGE_DATA[0];
    const others = SEO_PAGES[lang].filter(p => p.path !== page.path);

    useSeoHead({
        title: page.title,
        description: page.description,
        path: page.path,
        lang,
        jsonLd: [
            productJsonLd(page.description, lang),
            faqJsonLd(page.faq),
            {
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'DineUp', item: SITE_URL + home },
                    { '@type': 'ListItem', position: 2, name: page.eyebrow, item: SITE_URL + page.path },
                ],
            },
        ],
    });

    useEffect(() => { window.scrollTo(0, 0); }, [page.path]);

    return (
        <div className="lp min-h-screen">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-5 focus:py-2.5 focus:text-white">
                {ui.skip}
            </a>
            <SiteHeader />

            <main id="main">
                {/* ── Apertura ─────────────────────────────────────────── */}
                <section aria-labelledby="seo-h1">
                    <div className="wrap pt-28 pb-16 sm:pt-32 sm:pb-20 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
                        <div className="lg:col-span-7">
                            <nav aria-label={ui.crumbs} className="text-[14px] text-[var(--muted)]">
                                <Link to={home} className="link-u">DineUp</Link> <span aria-hidden="true">/</span> {page.eyebrow}
                            </nav>
                            <h1 id="seo-h1" className="h2 mt-5 [text-wrap:balance]" style={{ fontSize: 'clamp(34px, 6vw, 58px)' }}>{page.h1}</h1>
                            <p className="lead mt-6 max-w-[620px]">{page.lead}</p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <a href={`${home}#contatti`} className="btn btn-orange">
                                    {ui.demo} <ArrowRight size={18} className="arr" aria-hidden="true" />
                                </a>
                                <a href={`${home}#prezzi`} className="btn btn-line">{ui.allPrices}</a>
                            </div>
                        </div>
                        <figure className="lg:col-span-5">
                            <img src={page.image.src} alt={page.image.alt} width={800} height={600}
                                 className="w-full aspect-[4/3] object-cover rounded-[28px] shadow-[0_30px_60px_-30px_rgba(42,31,24,.45)]" />
                        </figure>
                    </div>
                </section>

                {/* ── Passi ────────────────────────────────────────────── */}
                <section aria-labelledby="seo-steps" className="bg-[var(--cream-2)]">
                    <div className="wrap py-16 sm:py-20">
                        <h2 id="seo-steps" className="h2">{page.stepsTitle}</h2>
                        <ol className="mt-10 grid gap-8 md:grid-cols-3">
                            {page.steps.map((s, i) => (
                                <li key={s.t} className="border-t-2 border-[var(--ink)] pt-5">
                                    <span className="text-[15px] font-black text-[var(--orange-text)]" style={{ fontFamily: 'var(--f-display)' }}>0{i + 1}</span>
                                    <h3 className="feat-t mt-2">{s.t}</h3>
                                    <p className="mt-2 text-[16px] leading-relaxed text-[var(--ink-2)]">{s.d}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* ── Funzioni ─────────────────────────────────────────── */}
                <section aria-labelledby="seo-feat">
                    <div className="wrap py-16 sm:py-20">
                        <h2 id="seo-feat" className="h2">{page.featuresTitle}</h2>
                        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                            {page.features.map(f => (
                                <li key={f.t} className="flex gap-4">
                                    <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[var(--cream-2)] text-[var(--orange-text)]">
                                        <f.icon size={22} aria-hidden="true" />
                                    </span>
                                    <div>
                                        <h3 className="feat-t">{f.t}</h3>
                                        <p className="mt-1.5 text-[16px] leading-relaxed text-[var(--ink-2)]">{f.d}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* ── Prezzo ───────────────────────────────────────────── */}
                <section aria-labelledby="seo-price" className="on-night">
                    <div className="wrap py-14 sm:py-16 grid gap-6 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-8">
                            <h2 id="seo-price" className="h2">{page.price.title}</h2>
                            <p className="lead mt-4 max-w-[680px]">{page.price.text}</p>
                        </div>
                        <div className="lg:col-span-4 flex flex-wrap gap-3 lg:justify-end">
                            <a href={`${home}#prezzi`} className="btn btn-orange">{ui.prices} <ArrowRight size={18} className="arr" aria-hidden="true" /></a>
                        </div>
                    </div>
                </section>

                {/* ── Domande ──────────────────────────────────────────── */}
                <section aria-labelledby="seo-faq">
                    <div className="wrap py-16 sm:py-20 grid gap-10 lg:grid-cols-12 lg:gap-10">
                        <div className="lg:col-span-4">
                            <h2 id="seo-faq" className="h2">{ui.faq}</h2>
                            <p className="mt-5 text-[16px] text-[var(--ink-2)]">
                                {ui.missing} <a href={`${home}#contatti`} className="link-u font-semibold text-[var(--ink)]">{ui.write}</a>.
                            </p>
                        </div>
                        <div className="lg:col-span-8 border-b border-[var(--rule-2)]">
                            {page.faq.map(item => (
                                <details key={item.q} className="border-t border-[var(--rule-2)]">
                                    <summary className="flex items-center gap-4 py-5 text-[18px] sm:text-[19px] font-extrabold leading-snug"
                                             style={{ fontFamily: 'var(--f-display)' }}>
                                        <h3 className="flex-1">{item.q}</h3>
                                        <span aria-hidden="true" className="faq-mark" />
                                    </summary>
                                    <p className="pb-6 pr-12 text-[16px] text-[var(--ink-2)] max-w-[680px]">{item.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Altre pagine e contatto ──────────────────────────── */}
                <section aria-labelledby="seo-more" className="bg-[var(--cream-2)]">
                    <div className="wrap py-16 sm:py-20 grid gap-10 lg:grid-cols-12 lg:gap-10">
                        <div className="lg:col-span-6">
                            <h2 id="seo-more" className="h2">{ui.more}</h2>
                            <ul className="mt-6 grid gap-3">
                                {others.map(o => (
                                    <li key={o.path}>
                                        <Link to={o.path} className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 text-[18px] font-extrabold shadow-[0_14px_30px_-22px_rgba(42,31,24,.5)]"
                                              style={{ fontFamily: 'var(--f-display)' }}>
                                            {o.label}<ArrowRight size={18} className="text-[var(--orange-text)]" aria-hidden="true" />
                                        </Link>
                                    </li>
                                ))}
                                <li>
                                    <Link to={home} className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 text-[18px] font-extrabold shadow-[0_14px_30px_-22px_rgba(42,31,24,.5)]"
                                          style={{ fontFamily: 'var(--f-display)' }}>
                                        {ui.all}<ArrowRight size={18} className="text-[var(--orange-text)]" aria-hidden="true" />
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div className="lg:col-span-6">
                            <h2 className="h2">{ui.cta}</h2>
                            <ul className="mt-6 grid gap-3 text-[16px] text-[var(--ink-2)]">
                                {ui.points.map(t => (
                                    <li key={t} className="flex gap-2.5"><Check size={18} className="mt-0.5 flex-none text-[var(--orange-text)]" aria-hidden="true" />{t}</li>
                                ))}
                            </ul>
                            <a href={`${home}#contatti`} className="btn btn-orange mt-8">
                                {ui.demo} <ArrowRight size={18} className="arr" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
};

export default SeoPage;
