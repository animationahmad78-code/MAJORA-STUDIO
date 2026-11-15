import { useEffect, useState } from 'react';
import { MajoraAbout, SupportIcon, defaultSupportContent, type SupportContent, type SupportItem, type SupportLink } from '../../mobile/src/majora-about';
import { api } from './api';
import { prepareImage } from './image-upload';
import { ErrorDialog } from './error-dialog';
import { markApiFieldErrors } from './form-feedback';
import { CustomIconInput } from './custom-icon-input';
import { useSettingsHistory } from './use-settings-history';
import { SettingsHistoryActions } from './settings-history-actions';
import './error-dialog.css';
import './majora-support.css';

const iconChoices = [
  ['phone', 'تلفن'], ['website', 'وب‌سایت'], ['instagram', 'اینستاگرام'], ['telegram', 'تلگرام'],
  ['whatsapp', 'واتساپ'], ['bale', 'بله'], ['rubika', 'روبیکا'], ['eitaa', 'ایتا'],
  ['email', 'ایمیل'], ['support', 'پشتیبانی'], ['chart', 'نمودار'], ['shield', 'سپر'],
  ['bolt', 'سرعت'], ['coins', 'هزینه'], ['store', 'فروشگاه'], ['factory', 'تولید'],
  ['service', 'خدمات'], ['company', 'شرکت'], ['project', 'پروژه']
] as const;

function IconPicker({ value, onChange, onError }: { value: string; onChange: (value: string) => void; onError: (message: string) => void }) {
  const custom = value.startsWith('data:image/');
  return <div className="support-icon-picker"><label>آیکون<span><SupportIcon icon={value}/><select value={custom ? 'custom' : value} onChange={event => onChange(event.target.value === 'custom' ? value : event.target.value)}>{iconChoices.map(([id, label]) => <option value={id} key={id}>{label}</option>)}{custom && <option value="custom">آیکون اختصاصی</option>}</select></span></label><CustomIconInput value={custom ? value : null} onChange={next => onChange(next ?? 'support')} onError={onError}/></div>;
}

function SectionPreview({ content, section }: { content: SupportContent; section: 'hero' | 'benefits' | 'audiences' | 'links' }) {
  const focused = { ...content, showHero: section === 'hero' && content.showHero, showBenefits: section === 'benefits' && content.showBenefits, showAudiences: section === 'audiences' && content.showAudiences, links: section === 'links' ? content.links : [] };
  return <details className="support-section-preview" open><summary>پیش‌نمایش زندهٔ همین بخش</summary><div><MajoraAbout content={focused} onBack={() => {}}/></div></details>;
}

export function MajoraSupport() {
  const [content, setContent] = useState<SupportContent | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { void api<SupportContent>('/majora-support').then(setContent).catch(e => setError(e instanceof Error ? e.message : 'دریافت صفحه ماژورا انجام نشد.')); }, []);
  if (error) return <section className="card" role="alert">{error}<button onClick={() => { setError(''); void api<SupportContent>('/majora-support').then(setContent).catch(e => setError(e.message)); }}>تلاش دوباره</button></section>;
  return content ? <MajoraAbout content={content} logo="/brand/majora-logo.png" onBack={() => { window.location.hash = '#/dashboard'; }} /> : <section className="card" role="status">در حال دریافت صفحهٔ ماژورا…</section>;
}

export function AdminMajoraSupport() {
  const history = useSettingsHistory<SupportContent>();
  const content = history.value, setContent = history.edit;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState('');
  const fail = (message: string) => { setError(message); setDialog(message); };
  useEffect(() => { void api<SupportContent>('/admin/majora-support').then(history.load).catch(e => fail(e instanceof Error ? e.message : 'تنظیمات صفحه ماژورا دریافت نشد.')); }, []);
  const scalar = <K extends keyof SupportContent>(key: K, value: SupportContent[K]) => setContent(current => current ? { ...current, [key]: value } : current);
  const item = (group: 'benefits' | 'audiences', id: string, patch: Partial<SupportItem>) => setContent(current => current ? { ...current, [group]: current[group].map(x => x.id === id ? { ...x, ...patch } : x) } : current);
  const link = (id: string, patch: Partial<SupportLink>) => setContent(current => current ? { ...current, links: current.links.map(x => x.id === id ? { ...x, ...patch } : x) } : current);
  const image = async (field: 'logoDataUrl' | 'bannerDataUrl', file?: File) => {
    if (!file) return;
    try { scalar(field, await prepareImage(file)); setError(''); }
    catch (e) { fail(e instanceof Error ? e.message : 'تصویر خوانده نشد.'); }
  };
  const save = async () => {
    if (!content || busy) return;
    const invalid = !content.heading.trim() ? { field: 'supportHeading', message: 'عنوان صفحهٔ ماژورا را وارد کنید.' }
      : !content.heroTitle.trim() ? { field: 'supportHeroTitle', message: 'تیتر بنر را وارد کنید.' }
      : content.links.filter(x => x.enabled).map(x => ({ link: x, valid: /^(https:\/\/[^\s/]+(?:\/[^\s]*)?|tel:[+\d][\d\s-]*|mailto:[^\s@]+@[^\s@]+)$/.test(x.url) })).find(x => !x.valid);
    if (invalid) {
      const message = 'message' in invalid ? invalid.message : `مقصد «${invalid.link.label}» معتبر نیست؛ نشانی امن https:// یا شمارهٔ tel: وارد کنید.`;
      const field = 'field' in invalid ? invalid.field : `supportLink-${invalid.link.id}`;
      markApiFieldErrors({ [field]: [message] });fail(message);return;
    }
    setBusy(true); setError(''); setNotice('');
    try { history.load(await api<SupportContent>('/admin/majora-support', 'PUT', content, { silentError: true })); setNotice('صفحهٔ ماژورا ذخیره شد؛ تغییرات برای همه نمایش داده می‌شود.'); }
    catch (e) { fail(e instanceof Error ? e.message : 'ذخیرهٔ صفحه انجام نشد.'); }
    finally { setBusy(false); }
  };
  if (!content) return <section className="card" role="status">{error || 'در حال دریافت تنظیمات صفحهٔ ماژورا…'}</section>;
  return <div className="support-admin" dir="rtl">
    <div className="page-intro"><h2>صفحهٔ ماژورا</h2><p>چینش فعلی حفظ می‌شود. هر مورد را ویرایش، پنهان یا حذف کنید؛ موارد روشن خودکار کنار هم قرار می‌گیرند.</p></div>
    <SettingsHistoryActions {...history} onUndo={history.undo} onRedo={history.redo} onRestore={history.restore} defaultLabel="بازگشت به تنظیمات ذخیره‌شده"/>
    <button type="button" onClick={() => setContent({ ...defaultSupportContent, revision: content.revision })}>بازگشت صفحهٔ ماژورا به تنظیمات پیش‌فرض</button>
    {error && <p className="field-error" role="alert">{error}</p>}{notice && <p className="success" role="status">{notice}</p>}
    <section className="card"><h3>سربرگ و بنر</h3><div className="form-grid"><label>عنوان صفحه<input name="supportHeading" value={content.heading} maxLength={100} onChange={e => scalar('heading', e.target.value)}/></label><label>تیتر بنر<input name="supportHeroTitle" value={content.heroTitle} maxLength={180} onChange={e => scalar('heroTitle', e.target.value)}/></label></div><label>متن معرفی<textarea value={content.description} maxLength={1600} onChange={e => scalar('description', e.target.value)}/></label>
      <div className="support-image-controls"><div><label>جایگزینی لوگوی صفحه<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void image('logoDataUrl', e.target.files?.[0])}/></label>{content.logoDataUrl && <button type="button" onClick={() => scalar('logoDataUrl', null)}>بازگشت به لوگوی پیش‌فرض</button>}</div><div><label>تصویر بنر / بخش تصویری بالای صفحه<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void image('bannerDataUrl', e.target.files?.[0])}/></label>{content.bannerDataUrl && <button type="button" onClick={() => scalar('bannerDataUrl', null)}>بازگشت به طرح فعلی</button>}</div></div>
      <div className="support-logo-controls"><label>اندازهٔ لوگو ({content.logoSize ?? 100}٪)<input type="range" min={60} max={150} value={content.logoSize ?? 100} onChange={e => scalar('logoSize', Number(e.target.value))}/></label><div className="invoice-logo-move"><strong>جابجایی لوگو</strong><div>{([['↑',0,-4],['→',4,0],['↓',0,4],['←',-4,0]] as const).map(([label,dx,dy]) => <button type="button" key={label} aria-label={`لوگو ${label}`} onClick={() => setContent(current => current ? { ...current, logoOffsetX: Math.max(-80,Math.min(80,(current.logoOffsetX ?? 0)+dx)), logoOffsetY: Math.max(-80,Math.min(80,(current.logoOffsetY ?? 0)+dy)) } : current)}>{label}</button>)}</div><small>افقی: {content.logoOffsetX ?? 0} · عمودی: {content.logoOffsetY ?? 0}</small></div></div>
      <label className="check-label"><input type="checkbox" checked={content.showHero} onChange={e => scalar('showHero', e.target.checked)}/>نمایش سربرگ و بنر</label><SectionPreview content={content} section="hero"/></section>
    {(['benefits', 'audiences'] as const).map(group => <section className="card" key={group}><div className="card-head"><h3>{group === 'benefits' ? 'مزیت‌ها' : 'نوع کسب‌وکارها'}</h3><label className="check-label"><input type="checkbox" checked={group === 'benefits' ? content.showBenefits : content.showAudiences} onChange={e => scalar(group === 'benefits' ? 'showBenefits' : 'showAudiences', e.target.checked)}/>نمایش بخش</label></div><SectionPreview content={content} section={group}/>
      <div className="support-admin-list">{content[group].map(entry => <div className="support-admin-row" key={entry.id}><div className="support-admin-row-head"><strong>{entry.title || 'مورد تازه'}</strong><label className="check-label"><input type="checkbox" checked={entry.enabled} onChange={e => item(group, entry.id, { enabled: e.target.checked })}/>نمایش</label></div><div className="support-admin-fields"><label>عنوان<input value={entry.title} maxLength={90} onChange={e => item(group, entry.id, { title: e.target.value })}/></label>{group === 'benefits' && <label>توضیح<input value={entry.description} maxLength={240} onChange={e => item(group, entry.id, { description: e.target.value })}/></label>}<IconPicker value={entry.icon} onChange={value => item(group, entry.id, { icon: value })} onError={fail}/><button type="button" onClick={() => scalar(group, content[group].filter(x => x.id !== entry.id))}>حذف</button></div></div>)}</div>
      {content[group].length < (group === 'benefits' ? 8 : 10) && <button type="button" onClick={() => scalar(group, [...content[group], { id: crypto.randomUUID(), title: 'عنوان تازه', description: '', icon: group === 'benefits' ? 'shield' : 'store', enabled: false }])}>افزودن مورد</button>}
    </section>)}
    <section className="card"><h3>وب‌سایت و راه‌های ارتباطی</h3><p className="hint">برای تماس، نشانی را با tel: و برای وب‌سایت یا شبکه اجتماعی با https:// وارد کنید. فقط موارد روشن در صفحه دیده می‌شوند.</p><SectionPreview content={content} section="links"/>
      <div className="support-admin-list">{content.links.map(entry => <div className="support-admin-row" key={entry.id}><div className="support-admin-row-head"><strong>{entry.label || 'راه ارتباطی تازه'}</strong><label className="check-label"><input type="checkbox" checked={entry.enabled} onChange={e => link(entry.id, { enabled: e.target.checked })}/>نمایش</label></div><div className="support-admin-fields"><label>عنوان<input value={entry.label} maxLength={90} onChange={e => link(entry.id, { label: e.target.value })}/></label><label>متن نمایشی<input value={entry.value} maxLength={160} dir="auto" onChange={e => link(entry.id, { value: e.target.value })}/></label><label>مقصد لینک<input name={`supportLink-${entry.id}`} value={entry.url} maxLength={500} dir="ltr" onChange={e => link(entry.id, { url: e.target.value })}/></label><IconPicker value={entry.icon} onChange={value => link(entry.id, { icon: value })} onError={fail}/><button type="button" onClick={() => scalar('links', content.links.filter(x => x.id !== entry.id))}>حذف</button></div></div>)}</div>
      {content.links.length < 12 && <button type="button" onClick={() => scalar('links', [...content.links, { id: crypto.randomUUID(), label: 'راه ارتباطی', value: '', url: 'https://', icon: 'website', enabled: false }])}>افزودن راه ارتباطی</button>}
    </section>
    <details className="card support-live-preview"><summary>پیش‌نمایش همین صفحه</summary><MajoraAbout content={content} onBack={() => {}} /></details>
    <button className="primary support-admin-save" type="button" disabled={busy} onClick={() => void save()}>{busy ? 'در حال ذخیره…' : 'ذخیرهٔ صفحهٔ ماژورا'}</button>
    <ErrorDialog message={dialog} onClose={() => setDialog('')}/>
  </div>;
}
