export type InvoiceTemplateId = 'classic' | 'modern' | 'minimal' | 'editorial' | 'ledger';
export type InvoicePalette = { primary: string; accent: string; surface: string; text: string; border: string };
export type InvoiceLogoStyle = { size: number; offsetX: number; offsetY: number; backgroundOffsetX?: number; backgroundOffsetY?: number; shape: 'none' | 'circle' | 'square' | 'rectangle'; width: number; height: number; radius: number; color: string; opacity: number };
export type InvoiceAppearance = { template: InvoiceTemplateId; palette: InvoicePalette; logo: InvoiceLogoStyle; variants?: Partial<Record<InvoiceTemplateId, { palette: InvoicePalette; logo: InvoiceLogoStyle }>> };

export const templates: { id: InvoiceTemplateId; title: string; description: string; palette: InvoicePalette }[] = [
  { id: 'classic', title: 'کلاسیک', description: 'آشنای بازار، مناسب فاکتور رسمی فروشگاهی', palette: { primary: '#082d60', accent: '#c99135', surface: '#eaf4fc', text: '#082a55', border: '#82b8e8' } },
  { id: 'modern', title: 'مدرن', description: 'خطوط تمیز و کنتراست بالا', palette: { primary: '#133c61', accent: '#13a8b5', surface: '#e8f7f7', text: '#14324b', border: '#8fc9cf' } },
  { id: 'minimal', title: 'مینیمال', description: 'ساده و کم‌رنگ برای چاپ روزمره', palette: { primary: '#243445', accent: '#60798e', surface: '#f1f4f6', text: '#1f2c39', border: '#aebbc5' } },
  { id: 'editorial', title: 'ویترین', description: 'سربرگ پررنگ برای برندهای خاص', palette: { primary: '#452a50', accent: '#be8799', surface: '#f8edf3', text: '#392d42', border: '#cdaebd' } },
  { id: 'ledger', title: 'دفتر تجاری', description: 'جدول روشن و خوانایی بیشتر ارقام', palette: { primary: '#205347', accent: '#a08b4f', surface: '#eef6f0', text: '#233e36', border: '#9bb9ab' } }
];
export const defaultInvoiceAppearance: InvoiceAppearance = {
  template: 'classic', palette: templates[0].palette,
  logo: { size: 118, offsetX: 0, offsetY: 0, shape: 'none', width: 145, height: 145, radius: 18, color: '#082d60', opacity: 100 }
};
