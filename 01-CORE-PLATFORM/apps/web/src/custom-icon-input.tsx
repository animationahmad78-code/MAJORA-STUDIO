import { useRef, useState } from 'react';
import { prepareIcon } from './icon-upload';

export function CustomIconInput({ value, onChange, onError }: { value?: string | null; onChange: (value: string | null) => void; onError: (message: string) => void }) {
  const pasteRef = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [removeWhite, setRemoveWhite] = useState(false);
  const accept = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try { onChange(await prepareIcon(file, removeWhite)); }
    catch (error) { onError(error instanceof Error ? error.message : 'آیکون خوانده نشد.'); }
    finally { setBusy(false); }
  };
  return <details className="custom-icon-input"><summary>{value ? 'آیکون اختصاصی انتخاب شده' : 'آیکون اختصاصی: بارگذاری یا جای‌گذاری'}</summary>
    <label className="check-label"><input type="checkbox" checked={removeWhite} onChange={e => setRemoveWhite(e.target.checked)}/>حذف پس‌زمینهٔ سفید تصویر هنگام بارگذاری</label>
    <label>آیکون اختصاصی<input type="file" accept="image/png,image/webp,image/jpeg" onChange={e => { void accept(e.target.files?.[0]); e.target.value = ''; }}/></label>
    <button ref={pasteRef} type="button" disabled={busy} onPaste={event => { const file = [...event.clipboardData.items].find(item => item.kind === 'file' && item.type.startsWith('image/'))?.getAsFile(); if (file) { event.preventDefault(); void accept(file); } }} onClick={() => { pasteRef.current?.focus(); }}>جای‌گذاری تصویر از کلیپ‌بورد</button>
    <small>دکمه را بزنید و Ctrl+V؛ تصویر در قاب ۱۲۸×۱۲۸ قرار می‌گیرد. شفافیت PNG و WebP حفظ می‌شود.</small>
    {value && <span className="custom-icon-preview"><img src={value} alt="پیش‌نمایش آیکون سفارشی"/><button type="button" onClick={() => onChange(null)}>حذف آیکون اختصاصی</button></span>}
  </details>;
}
