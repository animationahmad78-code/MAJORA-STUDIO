import './settings-history-actions.css';

export function SettingsHistoryActions({ onUndo, onRedo, onRestore, canUndo, canRedo, changed, defaultLabel = 'بازگشت به آخرین تنظیمات ذخیره‌شده' }: { onUndo: () => void; onRedo: () => void; onRestore: () => void; canUndo: boolean; canRedo: boolean; changed: boolean; defaultLabel?: string }) {
  return <div className="settings-history-actions" role="group" aria-label="کنترل تغییرات تنظیمات">
    <button type="button" onClick={onUndo} disabled={!canUndo} title="بازگشت یک تغییر">↶ بازگشت</button>
    <button type="button" onClick={onRedo} disabled={!canRedo} title="انجام دوباره">↷ انجام دوباره</button>
    <button type="button" onClick={onRestore} disabled={!changed}>{defaultLabel}</button>
  </div>;
}
