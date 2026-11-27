// Tệp llms.txt giúp các công cụ AI (ChatGPT, Gemini, Perplexity...) hiểu nhanh về cửa hàng (GEO).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import s from '../data/settings.json';
export const GET: APIRoute = async ({ site }) => {
  const products = (await getCollection('products', (p) => p.data.published)).sort((a, b) => a.data.order - b.data.order);
  const faqs = (await getCollection('faqs')).sort((a, b) => a.data.order - b.data.order);
  const u = (p: string) => new URL(p, site).href;
  const lines = [
    `# ${s.siteName}`, '', `> ${s.tagline}. Địa chỉ: ${s.address}. Hotline: ${s.hotlineDisplay}. Zalo: ${s.zalo}. Giờ mở cửa: ${s.openingHours}.`, '',
    '## Sản phẩm', ...products.map((p) => `- [VinFast ${p.data.name}](${u(`/san-pham/${p.id}/`)}): ${p.data.summary} Giá: ${(p.data.salePrice ?? p.data.price)?.toLocaleString('vi-VN') ?? 'liên hệ'}${(p.data.salePrice ?? p.data.price) ? ' đồng' : ''}. ${p.data.range ?? ''} ${p.data.license ? '' : 'Không cần bằng lái.'}`), '',
    '## Hỏi đáp', ...faqs.map((f) => `- ${f.data.question} ${(f.body ?? '').trim()}`), '',
    '## Trang chính', `- [Cửa hàng & dịch vụ](${u('/cua-hang/')})`, `- [Liên hệ](${u('/lien-he/')})`, `- [Tin tức](${u('/tin-tuc/')})`,
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
