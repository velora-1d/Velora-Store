export type Product = {
  id: string;
  slug?: string;
  name: string;
  eyebrow: string;
  price: number;
  originalPrice: number;
  type: string;
  accent: string;
  mark: string;
  checkoutUrl: string;
  imageUrl?: string | null;
};

export const products: Product[] = [
  { id: 'wrdzkm1g8415', name: 'YT Shorts Automations', eyebrow: 'AUTOMATION', price: 35000, originalPrice: 150000, type: 'Digital', accent: 'sky', mark: 'YT\nSHORTS', checkoutUrl: 'https://lynk.id/velora_/wrdzkm1g8415/checkout' },
  { id: 'enoe5y4x1d37', name: 'Video Affiliate Generator', eyebrow: 'CREATOR KIT', price: 30000, originalPrice: 147000, type: 'Digital', accent: 'lime', mark: 'VIDEO\nAFFILIATE', checkoutUrl: 'https://lynk.id/velora_/enoe5y4x1d37/checkout' },
  { id: '3yvzledq0mgv', name: 'Website Tanpa Coding', eyebrow: 'AI PLAYBOOK', price: 45000, originalPrice: 250000, type: 'Digital', accent: 'peach', mark: 'NO-CODE\nWEB', checkoutUrl: 'https://lynk.id/velora_/3yvzledq0mgv/checkout' },
  { id: 'qzlgr8gg5p48', name: 'Image & Video Generator', eyebrow: 'CREATOR KIT', price: 30000, originalPrice: 130000, type: 'Digital', accent: 'violet', mark: 'IMAGE +\nVIDEO', checkoutUrl: 'https://lynk.id/velora_/qzlgr8gg5p48/checkout' },
  { id: 'ejmqpyymr7ow', name: 'Konten Youtube Automations', eyebrow: 'AUTOMATION', price: 50000, originalPrice: 250000, type: 'Digital', accent: 'yellow', mark: 'YT\nCONTENT', checkoutUrl: 'https://lynk.id/velora_/ejmqpyymr7ow/checkout' },
  { id: 'q9ddwd140yxo', name: 'Tiktok UGC Generator', eyebrow: 'CREATOR KIT', price: 29000, originalPrice: 99000, type: 'Digital', accent: 'coral', mark: 'TIKTOK\nUGC', checkoutUrl: 'https://lynk.id/velora_/q9ddwd140yxo/checkout' }
];

export const categories = ['Semua', 'Digital', 'Creator Kit', 'Automation', 'AI Playbook'];

export const formatIDR = (value: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
}).format(value);
