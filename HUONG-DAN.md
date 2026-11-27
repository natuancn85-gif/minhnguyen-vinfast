# Trang web Minh Nguyễn VinFast

Trang web làm bằng Astro, có trang quản trị Decap CMS để tự thêm, sửa xe, tin tức, dịch vụ, logo.

## Cấu trúc
- `src/content/products/` : mỗi xe là một tệp (giá, ảnh, thông số).
- `src/content/news/` : bài tin tức.
- `src/content/services/`, `src/content/faqs/` : dịch vụ và câu hỏi thường gặp.
- `src/data/settings.json` : tên cửa hàng, logo, hotline, Zalo, địa chỉ, banner.
- `src/data/gioi-thieu.md` : nội dung trang Giới thiệu.
- `public/images/` : logo, ảnh. Ảnh tải lên từ trang quản trị nằm ở `public/images/uploads/`.
- `public/admin/` : trang quản trị (`/admin`).

## Chạy thử trên máy
```
npm install
npm run dev        # mở http://localhost:4321
npx decap-server   # (cửa sổ khác) để dùng trang quản trị tại http://localhost:4321/admin
```

## Đưa lên mạng (Netlify, miễn phí)
1. Tạo kho GitHub tên `minhnguyen-vinfast`, đưa toàn bộ thư mục này lên.
2. Sửa dòng `repo:` trong `public/admin/config.yml` thành `ten-tai-khoan/minhnguyen-vinfast`.
3. Netlify: Add new site → Import từ GitHub → chọn kho. Lệnh build và thư mục đã có sẵn trong `netlify.toml`.
4. Bật đăng nhập trang quản trị: GitHub → Settings → Developer settings → OAuth Apps → tạo app với callback `https://api.netlify.com/auth/done`; rồi Netlify → Site configuration → Access & security → OAuth → GitHub, dán Client ID và Secret.
5. Form đăng ký lái thử: Netlify tự nhận form, xem khách đăng ký ở Netlify → Forms (có thể bật gửi email thông báo).

## Khi có tên miền
- Sửa `site:` trong `astro.config.mjs` và `site_url:` trong `public/admin/config.yml`.
- Gắn tên miền trong Netlify → Domain management.
- Đăng ký Google Search Console, gửi `sitemap-index.xml`. Tạo Google Business Profile với đúng địa chỉ và hotline.

## SEO và GEO đã có
- Tiêu đề, mô tả riêng cho từng trang, thẻ chia sẻ Facebook/Zalo.
- Schema: MotorcycleDealer (cửa hàng), Product (từng xe), FAQPage, Article, BreadcrumbList.
- `sitemap-index.xml`, `robots.txt`, `llms.txt` (tóm tắt cho các công cụ AI).
