import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import './landing.css';
import { SiteFooter, SiteHeader } from './SiteChrome';
import { SITE_URL, faqJsonLd, useSeoHead } from './seo';
import { type Lang, homePath, useLang } from './lang';
import { GUIDES, type Guide } from './guides';

/**
 * Guide del sito vetrina: elenco (/guide, /en/guides) e singolo articolo. I testi sono in guides.ts;
 * le coppie di percorsi IT/EN in lang.ts (PAGE_PAIRS), per hreflang, sitemap e prerender.
 */
const UI = {
    it: {
        skip: 'Vai al contenuto', crumbs: 'Percorso', guides: 'Guide', index: '/guide',
        indexTitle: 'Guide per ristoranti, pizzerie e bar | DineUp',
        indexDescription: 'Guide pratiche per chi gestisce un locale: allergeni nel menu, menu QR, ordini al tavolo. Aggiornate e con le fonti ufficiali.',
        indexH1: 'Guide per chi gestisce un locale',
        indexLead: 'Regole, consigli pratici ed errori da evitare, spiegati in modo semplice. Con le fonti ufficiali in fondo a ogni guida.',
        read: 'Leggi la guida', min: 'min di lettura', updated: 'Aggiornata il',
        faq: 'Domande frequenti', sources: 'Fonti', note: 'Questa guida ha scopo informativo e non sostituisce una consulenza legale.',
        more: 'Altre guide', tryIt: 'Scopri DineUp', dateLocale: 'it-IT',
    },
    en: {
        skip: 'Skip to content', crumbs: 'Breadcrumb', guides: 'Guides', index: '/en/guides',
        indexTitle: 'Guides for restaurants, pizzerias and bars | DineUp',
        indexDescription: 'Practical guides for venue owners: menu allergens, QR code menus, table ordering. Up to date, with official sources.',
        indexH1: 'Guides for venue owners',
        indexLead: 'Rules, practical tips and mistakes to avoid, explained simply. With the official sources at the end of every guide.',
        read: 'Read the guide', min: 'min read', updated: 'Updated',
        faq: 'Frequently asked questions', sources: 'Sources', note: 'This guide is for information only and is not legal advice.',
        more: 'More guides', tryIt: 'Discover DineUp', dateLocale: 'en-GB',
    },
} as const;

const fmtDate = (iso: string, lang: Lang) =>
    new Date(iso + 'T12:00:00').toLocaleDateString(UI[lang].dateLocale, { day: 'numeric', month: 'long', year: 'numeric' });

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const ui = UI[useLang()];
    return (
        <div className="lp min-h-screen">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-5 focus:py-2.5 focus:text-white">
                {ui.skip}
            </a>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
        </div>
    );
};

const GuideCard: React.FC<{ g: Guide }> = ({ g }) => {
    const ui = UI[g.lang];
    return (
        <li>
            <Link to={g.path} className="group flex h-full flex-col rounded-[24px] bg-white p-6 sm:p-7 shadow-[0_14px_30px_-22px_rgba(42,31,24,.5)]">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--muted)]">
                    <Clock size={15} aria-hidden="true" /> {g.readMinutes} {ui.min}
                </span>
                <h2 className="feat-t mt-3 text-[22px] [text-wrap:balance]">{g.h1}</h2>
                <p className="mt-2 flex-1 text-[15.5px] leading-relaxed text-[var(--ink-2)]">{g.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold text-[var(--orange-text)]">
                    {ui.read} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
            </Link>
        </li>
    );
};

const GuidesIndex: React.FC = () => {
    const lang = useLang();
    const ui = UI[lang];
    const list = GUIDES.filter(g => g.lang === lang);
    useSeoHead({
        title: ui.indexTitle, description: ui.indexDescription, path: ui.index, lang,
        jsonLd: [{
            '@context': 'https://schema.org', '@type': 'CollectionPage', name: ui.indexH1, inLanguage: lang,
            url: SITE_URL + ui.index,
            hasPart: list.map(g => ({ '@type': 'Article', headline: g.h1, url: SITE_URL + g.path })),
        }],
    });
    return (
        <Shell>
            <section aria-labelledby="guides-h1">
                <div className="wrap pt-28 pb-16 sm:pt-32 sm:pb-24">
                    <nav aria-label={ui.crumbs} className="text-[14px] text-[var(--muted)]">
                        <Link to={homePath(lang)} className="link-u">DineUp</Link> <span aria-hidden="true">/</span> {ui.guides}
                    </nav>
                    <p className="eyebrow mt-6 flex items-center gap-2"><BookOpen size={16} aria-hidden="true" /> {ui.guides}</p>
                    <h1 id="guides-h1" className="h2 mt-4 [text-wrap:balance]" style={{ fontSize: 'clamp(34px, 6vw, 58px)' }}>{ui.indexH1}</h1>
                    <p className="lead mt-5 max-w-[640px]">{ui.indexLead}</p>
                    <ul className="mt-12 grid gap-5 md:grid-cols-2">
                        {list.map(g => <GuideCard key={g.path} g={g} />)}
                    </ul>
                </div>
            </section>
        </Shell>
    );
};

const Article: React.FC<{ g: Guide }> = ({ g }) => {
    const lang = g.lang;
    const ui = UI[lang];
    const others = GUIDES.filter(x => x.lang === lang && x.path !== g.path);
    useSeoHead({
        title: g.title, description: g.description, path: g.path, lang,
        jsonLd: [
            {
                '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description,
                inLanguage: lang, datePublished: g.updated, dateModified: g.updated,
                mainEntityOfPage: SITE_URL + g.path,
                author: { '@type': 'Organization', name: 'DineUp', url: SITE_URL + homePath(lang) },
                publisher: { '@type': 'Organization', name: 'Axiom Group', url: 'https://axiomgroup.it' },
                image: SITE_URL + '/og-dineup.jpg',
            },
            faqJsonLd(g.faq),
            {
                '@context': 'https://schema.org', '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'DineUp', item: SITE_URL + homePath(lang) },
                    { '@type': 'ListItem', position: 2, name: ui.guides, item: SITE_URL + ui.index },
                    { '@type': 'ListItem', position: 3, name: g.h1, item: SITE_URL + g.path },
                ],
            },
        ],
    });
    return (
        <Shell>
            <article aria-labelledby="guide-h1">
                <header className="wrap pt-28 pb-10 sm:pt-32">
                    <nav aria-label={ui.crumbs} className="text-[14px] text-[var(--muted)]">
                        <Link to={homePath(lang)} className="link-u">DineUp</Link> <span aria-hidden="true">/</span>{' '}
                        <Link to={ui.index} className="link-u">{ui.guides}</Link>
                    </nav>
                    <h1 id="guide-h1" className="h2 mt-6 max-w-[880px] [text-wrap:balance]" style={{ fontSize: 'clamp(32px, 5.4vw, 54px)' }}>{g.h1}</h1>
                    <p className="lead mt-5 max-w-[720px]">{g.lead}</p>
                    <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[var(--muted)]">
                        <span>{ui.updated} <time dateTime={g.updated}>{fmtDate(g.updated, lang)}</time></span>
                        <span className="flex items-center gap-1.5"><Clock size={14} aria-hidden="true" /> {g.readMinutes} {ui.min}</span>
                    </p>
                </header>

                <div className="wrap pb-16">
                    <div className="guide-body max-w-[720px]">
                        {g.sections.map(s => (
                            <section key={s.h2}>
                                <h2>{s.h2}</h2>
                                {s.paras.map((p, i) => <p key={i}>{p}</p>)}
                                {s.list && <ul>{s.list.map((li, i) => <li key={i}>{li}</li>)}</ul>}
                                {s.table && (
                                    <div className="guide-table">
                                        <table>
                                            <thead><tr>{s.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
                                            <tbody>{s.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        ))}

                        <section aria-labelledby="guide-faq">
                            <h2 id="guide-faq">{ui.faq}</h2>
                            {g.faq.map(f => (
                                <details key={f.q} className="border-t border-[var(--rule-2)]">
                                    <summary className="flex items-center gap-4 py-4 text-[17px] font-extrabold leading-snug" style={{ fontFamily: 'var(--f-display)' }}>
                                        <h3 className="flex-1 !m-0 !text-[17px]">{f.q}</h3>
                                        <span aria-hidden="true" className="faq-mark" />
                                    </summary>
                                    <p className="!mt-0 pb-5">{f.a}</p>
                                </details>
                            ))}
                        </section>

                        <aside className="mt-12 rounded-[24px] bg-[var(--cream-2)] p-6 sm:p-8">
                            <p className="!mt-0">{g.product.text}</p>
                            <Link to={g.product.path} className="btn btn-orange mt-5">
                                {ui.tryIt} <ArrowRight size={18} className="arr" aria-hidden="true" />
                            </Link>
                        </aside>

                        <section aria-labelledby="guide-sources" className="mt-12 text-[14.5px]">
                            <h2 id="guide-sources" className="!text-[20px]">{ui.sources}</h2>
                            <ul>
                                {g.sources.map(s => (
                                    <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="link-u">{s.label}</a></li>
                                ))}
                            </ul>
                            <p className="text-[var(--muted)]">{ui.note}</p>
                        </section>
                    </div>
                </div>
            </article>

            {others.length > 0 && (
                <section aria-labelledby="guide-more" className="bg-[var(--cream-2)]">
                    <div className="wrap py-16">
                        <h2 id="guide-more" className="h2">{ui.more}</h2>
                        <ul className="mt-8 grid gap-5 md:grid-cols-2">{others.map(o => <GuideCard key={o.path} g={o} />)}</ul>
                    </div>
                </section>
            )}
        </Shell>
    );
};

const GuidePage: React.FC = () => {
    const { pathname } = useLocation();
    const clean = pathname.replace(/\/+$/, '');
    const guide = GUIDES.find(g => g.path === clean);
    useEffect(() => { window.scrollTo(0, 0); }, [clean]);
    return guide ? <Article g={guide} /> : <GuidesIndex />;
};

export default GuidePage;
