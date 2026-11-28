// Tự căn ảnh xe vừa khung: đo vùng có xe (bỏ nền trong suốt) rồi phóng to, canh giữa
// để xe luôn hiện trọn bánh và đuôi, không bị cắt.
export type Box = { x0: number; y0: number; x1: number; y1: number; ar: number };
const mem = new Map<string, Promise<Box | null>>();

export function measure(src: string): Promise<Box | null> {
  if (!src) return Promise.resolve(null);
  const key = 'fit2:' + src;
  try { const c = sessionStorage.getItem(key); if (c) return Promise.resolve(JSON.parse(c)); } catch {}
  if (mem.has(src)) return mem.get(src)!;
  const p = new Promise<Box | null>((res) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onerror = () => res(null);
    im.onload = () => {
      try {
        const w = 240, h = Math.max(1, Math.round((w * im.naturalHeight) / im.naturalWidth));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(im, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        let x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        const b: Box = x1 < 0 ? { x0: 0, y0: 0, x1: 1, y1: 1, ar: w / h } : { x0: x0 / w, y0: y0 / h, x1: (x1 + 1) / w, y1: (y1 + 1) / h, ar: im.naturalWidth / im.naturalHeight };
        try { sessionStorage.setItem(key, JSON.stringify(b)); } catch {}
        res(b);
      } catch { res(null); }
    };
    im.src = src;
  });
  mem.set(src, p);
  return p;
}

// Đặt biến --fx/--fy/--fk cho phần tử dùng object-fit:contain, transform-origin 0 0
export function applyFit(el: HTMLElement, b: Box, pad = 0.9) {
  const W = el.offsetWidth, H = el.offsetHeight;
  if (!W || !H) return;
  const s0 = Math.min(W / b.ar, H);
  const ox = (W - b.ar * s0) / 2, oy = (H - s0) / 2;
  const bx = ox + b.x0 * b.ar * s0, by = oy + b.y0 * s0;
  const bw = (b.x1 - b.x0) * b.ar * s0, bh = (b.y1 - b.y0) * s0;
  if (bw < 2 || bh < 2) return;
  const k = Math.min((pad * W) / bw, (pad * H) / bh, 4);
  const tx = W / 2 - k * (bx + bw / 2), ty = H / 2 - k * (by + bh / 2);
  el.style.setProperty('--fx', `${(tx / W) * 100}%`);
  el.style.setProperty('--fy', `${(ty / H) * 100}%`);
  el.style.setProperty('--fk', String(k));
  el.classList.add('fitted');
}

export function fitImg(img: HTMLImageElement) {
  const src = img.currentSrc || img.src;
  if (!src || img.dataset.fitSrc === src) return;
  img.dataset.fitSrc = src;
  // data-fit-ref: đo theo một ảnh chuẩn (vd. góc nghiêng đầu tiên) để mọi góc xe cùng tỉ lệ
  measure(img.dataset.fitRef || src).then((b) => { if (b && (img.currentSrc || img.src) === src) applyFit(img, b, Number(img.dataset.pad) || 0.9); });
}

export function autoFit() {
  const run = (img: HTMLImageElement) => { if (img.complete && img.naturalWidth) fitImg(img); };
  document.querySelectorAll<HTMLImageElement>('img.bike-img').forEach(run);
  document.addEventListener('load', (e) => { const t = e.target as HTMLElement; if (t instanceof HTMLImageElement && t.classList.contains('bike-img')) fitImg(t); }, true);
}
