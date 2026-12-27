import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestJson } from '../services/api';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { CategoryIcon, LeafIcon } from './HerbIcons';

const SHOP_LINKS = [
  ['Health & Wellness', '/category/health-wellness', 'health-wellness'],
  ['Hair Care', '/category/hair-care', 'hair-care'],
  ['Face Care', '/category/face-care', 'face-care'],
  ['Body Care', '/category/body-care', 'body-care'],
  ['Spices', '/category/spices', 'spices'],
  ['Dry Fruits', '/category/dry-fruits', 'dry-fruits'],
  ['All Products', '/products', null],
];

const HELP_LINKS = [
  ['About Us', '/about'],
  ['Contact Us', '/contact'],
  ['Find Our Store', '/stores'],
  ['Track Order', '/orders'],
  ['Full Catalogue (PDF)', '/anjaneya-herbals-catalogue.pdf'],
  ['FAQs', '/information/faq'],
  ['Shipping Policy', '/information/shipping'],
  ['Refund Policy', '/information/refunds'],
  ['Privacy Policy', '/information/privacy'],
  ['Terms of Service', '/information/terms'],
];

const Footer = () => {
  const [email, setEmail] = useState(''), [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  const subscribe = async event => { event.preventDefault(); setBusy(true); try { const data = await requestJson('/newsletter', 'POST', { email, consent: true }); setStatus(data.message); setEmail(''); } catch (e) { setStatus(e.message); } finally { setBusy(false); } };

  return (
    <footer className="grain relative overflow-hidden bg-brand-moss text-brand-cream">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-sage/15 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-10 sm:px-8 sm:pb-28 lg:pt-14">
        {/* Masthead */}
        <div className="mb-8 flex flex-col gap-6 border-b border-brand-cream/15 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow mb-4 !text-brand-yellow">Anjaneya Herbals · Vijayawada</p>
            <p className="font-serif text-3xl font-light leading-[1.12] sm:text-4xl">
              The old herbs,<br /><em className="italic text-brand-yellow">honestly</em> priced.
            </p>
            <p className="mt-5 text-sm leading-relaxed text-brand-cream/70">
              76 products — single-herb raw powders, spices, oils and premium dry fruits. The source behind the brands, ground and packed at our own factory since 2003.
            </p>
          </div>
          <div className="w-full max-w-md">
            <p className="mb-3 text-sm font-bold">Letters from the apothecary</p>
            <p className="mb-4 text-xs leading-relaxed text-brand-cream/75">New harvests, restocks and seasonal rituals. No noise — unsubscribe anytime by contacting us.</p>
            <form className="flex overflow-hidden rounded-full bg-brand-cream p-1.5 shadow-lg" onSubmit={subscribe}>
              <label htmlFor="footer-newsletter-email" className="sr-only">Email address for newsletter</label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Your email address"
                required value={email} onChange={e => setEmail(e.target.value)}
                className="min-h-11 w-full min-w-0 bg-transparent px-4 text-brand-black placeholder:text-brand-earth/45 focus:outline-none"
              />
              <button disabled={busy} type="submit" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-brand-terracotta px-5 text-sm font-bold text-white transition-colors hover:bg-brand-moss disabled:opacity-60">
                {busy ? 'Saving…' : <>Subscribe <ArrowRight size={15} aria-hidden="true" /></>}
              </button>
            </form>
            {status && <p role="status" className="mt-3 text-sm text-brand-yellow">{status}</p>}
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-6 pb-7 lg:grid-cols-4">
          <nav aria-label="Shop">
            <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Shop</h3>
            <ul className="space-y-1 text-sm">
              {SHOP_LINKS.map(([label, href, slug]) => (
                <li key={href}><Link to={href} className="inline-flex min-h-9 items-center gap-2 text-brand-cream/80 transition-colors hover:text-brand-yellow"><CategoryIcon slug={slug} name={label} className="h-4 w-4 shrink-0 text-brand-yellow/80" />{label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Help and policies">
            <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Help</h3>
            <ul className="space-y-1 text-sm">
              {HELP_LINKS.map(([label, href]) => (
                <li key={href}>{href.endsWith('.pdf') ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-brand-cream/80 transition-colors hover:text-brand-yellow">{label}</a> : <Link to={href} className="inline-flex min-h-9 items-center text-brand-cream/80 transition-colors hover:text-brand-yellow">{label}</Link>}</li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-yellow">Visit / Write / Call</h3>
            <ul className="space-y-4 text-sm text-brand-cream/80">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-yellow" aria-hidden="true" />
                <span>Vijayawada, Andhra Pradesh<br /><Link to="/stores" className="font-bold text-brand-cream underline-offset-4 hover:text-brand-yellow hover:underline">Find our store</Link></span>
              </li>
              <li>
                <a href="tel:+917981793537" className="flex min-h-11 items-center gap-3 transition-colors hover:text-brand-yellow">
                  <Phone size={18} className="shrink-0 text-brand-yellow" aria-hidden="true" /> +91 79817 93537
                </a>
              </li>
              <li>
                <a href="mailto:medamkowsik2004@gmail.com" className="flex min-h-11 items-center gap-3 break-all transition-colors hover:text-brand-yellow">
                  <Mail size={18} className="shrink-0 text-brand-yellow" aria-hidden="true" /> medamkowsik2004@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-3 text-brand-cream/75">
                <LeafIcon className="h-5 w-5 shrink-0 text-brand-sage" />
                Mfg. Lic. No. A-1511/Ayur · Best before 24 months
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-brand-cream/15 pt-5 text-center text-xs text-brand-cream/70 sm:flex-row sm:text-left">
          <p>&copy; {new Date().getFullYear()} Anjaneya Herbals. All rights reserved.</p>
          <p className="font-serif text-sm italic text-brand-cream/70">Since 2003 · Raw herbs from the factory · Delivered across India</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

