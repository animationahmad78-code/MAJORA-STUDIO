import { useState } from 'react';
import type { InvoiceReceipt } from '@majora/database';
import { InvoiceDocument, type PaperSize } from '../../mobile/src/invoice-document';
import { defaultInvoiceAppearance, templates, type InvoiceAppearance, type InvoiceLogoStyle, type InvoicePalette } from './invoice-appearance';
import type { InvoiceBrand } from './api';
import './invoice-appearance-editor.css';

const colorFields: { key: keyof InvoicePalette; label: string }[] = [
  { key: 'primary', label: 'رنگ اصلی و سرتیترها' }, { key: 'accent', label: 'رنگ تأکیدی و جمع نهایی' },
  { key: 'surface', label: 'زمینهٔ ردیف‌ها' }, { key: 'text', label: 'متن اصلی' }, { key: 'border', label: 'خطوط جدول' }
];
const sample: InvoiceReceipt = {
  id: 'preview', number: 1024, at: new Date().toISOString(), dateJalali: '۱۴۰۵/۰۸/۲۴',
  customerName: 'مشتری نمونه', customerPhone: '۰۹۱۲۳۴۵۶۷۸۹', paymentMethod: 'تسویه‌شده',
  lines: [
    { name: 'کیف چرم قهوه‌ای مدل کلاسیک', quantity: 2, unitPriceRial: 3200000, totalRial: 6400000 },
    { name: 'کمربند چرمی مدل ۱۸', quantity: 1, unitPriceRial: 1800000, totalRial: 1800000 }
  ], totalRial: 8200000, subtotalRial: 8200000, paidRial: 8200000, balanceRial: 0
};
function alternatePalette(base: InvoicePalette, variant: number): InvoicePalette {
  if (variant === 0) return base;
  return variant === 1
    ? { primary: '#122d47', accent: '#bd8c51', surface: '#f7f2e9', text: '#243447', border: '#d3c2a8' }
    : { primary: '#1b5259', accent: '#c46c4d', surface: '#edf7f5', text: '#204047', border: '#a7c5c5' };
}
const hex = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);

export function InvoiceAppearanceEditor({ brand, onChange }: { brand: InvoiceBrand; onChange: (value: InvoiceAppearance) => void }) {
  const [paper, setPaper] = useState<PaperSize>('a4');
  const appearance = brand.appearance ?? defaultInvoiceAppearance;
  const setLogo = (changes: Partial<InvoiceLogoStyle>) => { const logo = { ...appearance.logo, ...changes }; onChange({ ...appearance, logo, variants: { ...appearance.variants, [appearance.template]: { palette: appearance.palette, logo } } }); };
  const setPalette = (changes: Partial<InvoicePalette>) => { const palette = { ...appearance.palette, ...changes }; onChange({ ...appearance, palette, variants: { ...appearance.variants, [appearance.template]: { palette, logo: appearance.logo } } }); };
  const chooseTemplate = (id: InvoiceAppearance['template']) => {
    const saved = appearance.variants?.[id];
    const palette = saved?.palette ?? templates.find(item => item.id === id)?.palette ?? templates[0].palette;
    const logo = saved?.logo ?? appearance.logo;
    onChange({ ...appearance, template: id, palette, logo,
      variants: { ...appearance.variants, [appearance.template]: { palette: appearance.palette, logo: appearance.logo } } });
  };
  const template = templates.find(item => item.id === appearance.template) ?? templates[0];
  return <section className="card invoice-appearance-editor">
    <div className="card-head"><h2>طرح و رنگ فاکتور</h2><small>انتخاب شما برای فاکتورهای بعدی است؛ سندهای صادرشده حفظ می‌شوند.</small></div>
    <div className="invoice-template-grid">{templates.map(item => <button type="button" key={item.id} className={`invoice-template-card ${appearance.template === item.id ? 'selected' : ''}`} onClick={() => chooseTemplate(item.id)} aria-pressed={appearance.template === item.id}><span className="invoice-template-swatch" style={{ background: item.palette.surface, borderColor: item.palette.border }}><i style={{ background: item.palette.primary }}/><b style={{ background: item.palette.accent }}/><em style={{ background: item.palette.border }}/></span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
    <div className="invoice-appearance-preset"><strong>ترکیب رنگ {template.title}</strong>{[0,1,2].map(index => <button type="button" key={index} onClick={() => setPalette(alternatePalette(template.palette, index))} style={{ background: alternatePalette(template.palette, index).primary, borderColor: alternatePalette(template.palette, index).accent }} aria-label={`ترکیب رنگ ${index + 1}`}>{index + 1}</button>)}</div>
    <details><summary>تنظیم دقیق رنگ‌های فاکتور</summary><div className="invoice-color-grid">{colorFields.map(field => <label key={field.key}>{field.label}<span><input type="color" value={hex(appearance.palette[field.key]) ? appearance.palette[field.key] : '#000000'} onChange={e => setPalette({ [field.key]: e.target.value })}/><input dir="ltr" maxLength={7} value={appearance.palette[field.key]} aria-invalid={!hex(appearance.palette[field.key])} onChange={e => setPalette({ [field.key]: e.target.value })}/></span>{!hex(appearance.palette[field.key]) && <small className="field-error">کد رنگ باید مانند ‎#082D60 باشد.</small>}</label>)}</div></details>
    <details open><summary>جایگاه و پس‌زمینهٔ لوگو</summary><p className="hint">لوگو با نسبت اصلی خود نمایش داده می‌شود. تنظیم اندازه و جابه‌جایی محدود شده تا متن فاکتور پوشانده نشود.</p>
      <div className="invoice-logo-controls"><label>اندازهٔ لوگو<input type="number" min={40} max={140} value={appearance.logo.size} onChange={e => setLogo({ size: Number(e.target.value) })}/></label><div className="invoice-logo-move"><strong>جابجایی لوگو</strong><div><button type="button" aria-label="لوگو به بالا" onClick={() => setLogo({ offsetY: Math.max(-20, appearance.logo.offsetY - 2) })}>↑</button><button type="button" aria-label="لوگو به راست" onClick={() => setLogo({ offsetX: Math.min(20, appearance.logo.offsetX + 2) })}>→</button><button type="button" aria-label="لوگو به پایین" onClick={() => setLogo({ offsetY: Math.min(20, appearance.logo.offsetY + 2) })}>↓</button><button type="button" aria-label="لوگو به چپ" onClick={() => setLogo({ offsetX: Math.max(-20, appearance.logo.offsetX - 2) })}>←</button></div><small>افقی: {appearance.logo.offsetX} · عمودی: {appearance.logo.offsetY}</small></div><label>پشت‌زمینهٔ لوگو<select value={appearance.logo.shape} onChange={e => setLogo({ shape: e.target.value as InvoiceLogoStyle['shape'] })}><option value="none">بدون پس‌زمینه</option><option value="circle">دایره</option><option value="square">مربع</option><option value="rectangle">مستطیل</option></select></label>
      {appearance.logo.shape !== 'none' && <><div className="invoice-logo-move"><strong>جابجایی پس‌زمینه</strong><div>{([['↑',0,-2],['→',2,0],['↓',0,2],['←',-2,0]] as const).map(([label,dx,dy]) => <button key={label} type="button" aria-label={`پس‌زمینه ${label}`} onClick={() => setLogo({ backgroundOffsetX: Math.max(-20, Math.min(20, (appearance.logo.backgroundOffsetX ?? 0) + dx)), backgroundOffsetY: Math.max(-20, Math.min(20, (appearance.logo.backgroundOffsetY ?? 0) + dy)) })}>{label}</button>)}</div><small>افقی: {appearance.logo.backgroundOffsetX ?? 0} · عمودی: {appearance.logo.backgroundOffsetY ?? 0}</small></div><label>عرض پس‌زمینه<input type="number" min={80} max={160} value={appearance.logo.width} onChange={e => setLogo({ width: Number(e.target.value) })}/></label><label>ارتفاع پس‌زمینه<input type="number" min={80} max={145} value={appearance.logo.height} onChange={e => setLogo({ height: Number(e.target.value) })}/></label><label>گردی گوشه<input type="number" min={0} max={90} value={appearance.logo.radius} onChange={e => setLogo({ radius: Number(e.target.value) })}/></label><label>رنگ پس‌زمینه<span className="invoice-logo-color"><input type="color" value={hex(appearance.logo.color) ? appearance.logo.color : '#ffffff'} onChange={e => setLogo({ color: e.target.value })}/><input dir="ltr" value={appearance.logo.color} maxLength={7} onChange={e => setLogo({ color: e.target.value })}/></span></label><label>شفافیت پس‌زمینه ({appearance.logo.opacity}٪)<input type="range" min={0} max={100} value={appearance.logo.opacity} onChange={e => setLogo({ opacity: Number(e.target.value) })}/></label></>}
      </div>
    </details>
    <details className="invoice-appearance-preview"><summary>پیش‌نمایش زندهٔ فاکتور {paper.toUpperCase()}</summary><div className="invoice-preview-options"><button type="button" onClick={() => setPaper('a4')} aria-pressed={paper === 'a4'}>A4</button><button type="button" onClick={() => setPaper('a5')} aria-pressed={paper === 'a5'}>A5</button></div><div className="invoice-appearance-preview-scroll"><div className="invoice-appearance-scaled" style={{ width: paper === 'a4' ? 397 : 280, height: paper === 'a4' ? 562 : 397 }}><div style={{ zoom: .5 }}><InvoiceDocument brand={brand} receipt={sample} mono={false} paper={paper} logo={brand.logoDataUrl || '/brand/majora-logo.png'}/></div></div></div></details>
  </section>;
}
