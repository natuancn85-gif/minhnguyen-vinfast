import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// TODO: đổi thành tên miền thật khi đã mua (ví dụ https://minhnguyenvinfast.vn)
export default defineConfig({
  site: 'https://minhnguyen-vinfast.netlify.app',
  integrations: [sitemap()],
});
