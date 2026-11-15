import { siInstagram, siTelegram, siWhatsapp } from 'simple-icons';
import baleIcon from './assets/social-icons/bale.svg';
import eitaaIcon from './assets/social-icons/eitaa.svg';
import rubikaIcon from './assets/social-icons/rubika.svg';
import './majora-about.css';

export type SupportItem = { id: string; title: string; description: string; icon: string; enabled: boolean };
export type SupportLink = { id: string; label: string; value: string; url: string; icon: string; enabled: boolean };
export type SupportContent = { revision: number; heading: string; heroTitle: string; description: string; logoDataUrl: string | null; bannerDataUrl: string | null; logoSize?: number; logoOffsetX?: number; logoOffsetY?: number; showHero: boolean; showBenefits: boolean; showAudiences: boolean; benefits: SupportItem[]; audiences: SupportItem[]; links: SupportLink[] };

export const defaultSupportContent: SupportContent = {
  revision: 1, heading: 'درباره ماژورا', heroTitle: 'ماژورا، یار هوشمند کسب‌وکارها',
  description: 'اگر در کسب‌وکارت کارهای تکراری، محاسبات زمان‌بر، ثبت اطلاعات، فاکتور، حسابداری یا پیگیری‌های دستی داری، ماژورا برایت یک سیستم اختصاصی روی موبایل طراحی می‌کند تا کارها ساده‌تر، سریع‌تر و دقیق‌تر انجام شود.',
  logoDataUrl: null, bannerDataUrl: null, showHero: true, showBenefits: true, showAudiences: true,
  benefits: [
    { id: 'less-error', title: 'خطای کمتر', description: 'کاهش خطاهای انسانی و افزایش دقت', icon: 'shield', enabled: true },
    { id: 'more-speed', title: 'سرعت بیشتر', description: 'انجام سریع‌تر کارها و صرفه‌جویی در زمان', icon: 'bolt', enabled: true },
    { id: 'less-cost', title: 'هزینه کمتر', description: 'کاهش هزینه‌های عملیاتی و افزایش بهره‌وری', icon: 'coins', enabled: true },
    { id: 'more-control', title: 'کنترل بهتر', description: 'دسترسی کامل به اطلاعات و گزارش‌های دقیق', icon: 'chart', enabled: true }
  ],
  audiences: [
    { id: 'retail', title: 'فروشگاهی', description: '', icon: 'store', enabled: true },
    { id: 'company', title: 'شرکتی', description: '', icon: 'company', enabled: true },
    { id: 'factory', title: 'تولیدی', description: '', icon: 'factory', enabled: true },
    { id: 'service', title: 'خدماتی', description: '', icon: 'service', enabled: true },
    { id: 'project', title: 'پروژه‌ای', description: '', icon: 'project', enabled: true }
  ],
  links: [
    { id: 'site', label: 'مشاهده سایت ماژورا', value: 'majoraapp.ir', url: 'https://majoraapp.ir', icon: 'website', enabled: true },
    { id: 'phone-one', label: 'تماس', value: '0910-579-6971', url: 'tel:09105796971', icon: 'phone', enabled: true },
    { id: 'phone-two', label: 'تماس', value: '0901-999-0440', url: 'tel:09019990440', icon: 'phone', enabled: true },
    { id: 'instagram', label: 'اینستاگرام', value: '@majora_app', url: 'https://www.instagram.com/majora_app/', icon: 'instagram', enabled: true }
  ]
};

const paths: Record<string, string> = {
  phone: 'M6.6 2.8 4 4.5c-.8.5-1.2 1.4-1 2.3 1.5 6.7 6.5 11.7 13.2 13.2.9.2 1.8-.2 2.3-1l1.7-2.6c.4-.6.2-1.4-.4-1.8l-3.3-2c-.6-.4-1.4-.2-1.8.3l-1.1 1.3a15 15 0 0 1-5.8-5.8l1.3-1.1c.5-.4.7-1.2.3-1.8l-2-3.3c-.4-.6-1.2-.8-1.8-.4Z',
  website: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 0c2.7 2.6 4 5.9 4 10s-1.3 7.4-4 10M12 2C9.3 4.6 8 7.9 8 12s1.3 7.4 4 10M2 12h20M4 7h16M4 17h16',
  email: 'M3 5h18v14H3zM3 6l9 7 9-7', support: 'M4 12a8 8 0 0 1 16 0v6h-4v-6h4M4 12v6h4v-6H4M16 20h-4',
  shield: 'M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5l-8-3Zm-4 9 3 3 5-5',
  bolt: 'M13 2 4 13h7l-1 9 10-12h-7V2Z', coins: 'M4 7c0-2 3-3 6-3s6 1 6 3-3 3-6 3-6-1-6-3Zm0 0v4c0 2 3 3 6 3m-6-3v4c0 2 3 3 6 3m5-7c3 0 6 1 6 3s-3 3-6 3-6-1-6-3 3-3 6-3Zm-6 3v4c0 2 3 3 6 3s6-1 6-3v-4',
  chart: 'M3 21V3m0 18h18M7 17v-5m4 5V8m4 9v-7m4 7V5', store: 'M3 9h18l-2-5H5L3 9Zm1 0v11h16V9M9 20v-7h6v7',
  company: 'M4 21V4h11v17M15 9h5v12M7 8h2m3 0h1m-6 4h2m3 0h1m-6 4h2m3 0h1M2 21h20',
  factory: 'M3 21V10l6 4v-4l6 4V5h6v16H3Zm4-4h2m4 0h2m4 0h2',
  service: 'M4 12a8 8 0 0 1 16 0M4 12v6h4v-6H4m16 0v6h-4v-6h4M12 20h5',
  project: 'M4 4h16v16H4zM8 9h8m-8 4h8m-8 4h5'
};

export function SupportIcon({ icon }: { icon: string }) {
  if (/^data:image\/(png|webp|jpeg);base64,/.test(icon)) return <img className="majora-symbol" src={icon} alt="" aria-hidden="true"/>;
  const image = icon === 'bale' ? baleIcon : icon === 'rubika' ? rubikaIcon : icon === 'eitaa' ? eitaaIcon : null;
  if (image) return <img className="majora-symbol" src={image} alt="" aria-hidden="true"/>;
  const social = icon === 'instagram' ? siInstagram.path : icon === 'telegram' ? siTelegram.path : icon === 'whatsapp' ? siWhatsapp.path : null;
  return <svg className="majora-symbol" viewBox="0 0 24 24" fill={social ? 'currentColor' : 'none'} stroke={social ? 'none' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={social ?? paths[icon] ?? paths.support}/></svg>;
}

export function MajoraAbout({ onBack, logo = '/brand/majora-logo.png', content = defaultSupportContent }: { onBack: () => void; logo?: string; content?: SupportContent }) {
  const activeLinks = content.links.filter(link => link.enabled);
  const site = activeLinks.find(link => link.id === 'site' || link.icon === 'website');
  const contacts = activeLinks.filter(link => link !== site);
  return <section className="majora-about" dir="rtl" aria-label="درباره ماژورا">
    <header className="majora-about-head"><h1>{content.heading}</h1><button onClick={onBack} aria-label="بازگشت">‹</button></header>
    {content.showHero && <div className="majora-about-hero">
      <div className="majora-about-copy"><img src={content.logoDataUrl || logo} alt="لوگوی MAJORA ماژورا" style={{ transform: `translate(${content.logoOffsetX ?? 0}px,${content.logoOffsetY ?? 0}px) scale(${(content.logoSize ?? 100) / 100})`, transformOrigin: 'center' }}/><h2>{content.heroTitle}</h2><p>{content.description}</p></div>
      <div className="majora-visual" aria-hidden="true">{content.bannerDataUrl ? <img className="majora-custom-banner" src={content.bannerDataUrl} alt=""/> : <><div className="majora-orbit"/><div className="majora-phone"><div className="majora-phone-camera"/><div className="majora-phone-screen"><strong>◈ MAJORA</strong><div className="majora-screen-chart"><span/><span/><span/><span/><span/><span/></div><div className="majora-screen-line"/><div className="majora-screen-line short"/><div className="majora-screen-tile"/><div className="majora-screen-tile"/></div></div><span className="majora-float float-chart">▂ ▅ ▇</span><span className="majora-float float-doc">▤</span><span className="majora-float float-gear">⚙</span></>}</div>
    </div>}
    {content.showBenefits && content.benefits.some(item => item.enabled) && <div className="majora-benefits">{content.benefits.filter(item => item.enabled).map((item, index) => <article key={item.id}><span className={`majora-benefit-icon ${['mint','blue','amber','violet'][index % 4]}`} aria-hidden="true"><SupportIcon icon={item.icon}/></span><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div>}
    {content.showAudiences && content.audiences.some(item => item.enabled) && <section className="majora-audiences"><h2>کسب‌وکارهایی که هوشمندشان کردیم</h2><p>از یک مشکل کوچک تا اتوماسیون کامل کسب‌وکار</p><div>{content.audiences.filter(item => item.enabled).map(item => <span key={item.id}><b aria-hidden="true"><SupportIcon icon={item.icon}/></b>{item.title}</span>)}</div></section>}
    {site && <a className="majora-site" href={site.url} target="_blank" rel="noopener noreferrer"><span className="majora-globe" aria-hidden="true"><SupportIcon icon={site.icon}/></span><span><strong dir="auto">{site.value}</strong><small>با ما بیشتر آشنا شوید</small></span><b>{site.label} ←</b></a>}
    {!!contacts.length && <div className="majora-contact-grid">{contacts.map(item => <a key={item.id} href={item.url} target={item.url.startsWith('https:') ? '_blank' : undefined} rel={item.url.startsWith('https:') ? 'noopener noreferrer' : undefined}><span aria-hidden="true"><SupportIcon icon={item.icon}/></span><small>{item.label}</small><strong dir="auto">{item.value}</strong></a>)}</div>}
  </section>;
}
