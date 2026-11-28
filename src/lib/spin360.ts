// Xoay 360°: tải trước toàn bộ khung hình, vẽ lên canvas, chuyển khung mượt bằng nội suy.
export function frameTemplate(sd?: string, hd?: string, cssWidth = innerWidth) {
  return hd && (cssWidth > 700 || cssWidth * (devicePixelRatio || 1) > 1600) ? hd : sd;
}

export class Spin {
  imgs: (HTMLImageElement | null)[] = [];
  ok: boolean[] = [];
  cur = 0; target = 0; drawn = -1; raf = 0; started = false;
  ctx: CanvasRenderingContext2D;
  onReady?: (img: HTMLImageElement) => void;
  constructor(public canvas: HTMLCanvasElement, public tpl: string, public count: number) {
    this.ctx = canvas.getContext('2d')!;
  }
  url(i: number) { return this.tpl.replace('{NN}', String(i + 1).padStart(2, '0')); }
  mod(i: number) { return ((i % this.count) + this.count) % this.count; }
  load() {
    if (this.started) return; this.started = true;
    // Thứ tự tải: khung đầu, rồi cách 4 khung, rồi phần còn lại (xoay được sớm, mịn dần)
    const order: number[] = [];
    for (const step of [this.count, 8, 4, 2, 1]) for (let i = 0; i < this.count; i += step) if (!order.includes(i)) order.push(i);
    let n = 0;
    const next = () => {
      if (n >= order.length) return;
      const i = order[n++];
      const im = new Image(); im.decoding = 'async';
      im.onload = () => {
        (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
          this.ok[i] = true;
          if (i === 0 || this.drawn < 0) this.first(im);
          this.key = ''; this.draw();
          next();
        });
      };
      im.onerror = () => next();
      im.src = this.url(i); this.imgs[i] = im;
    };
    for (let k = 0; k < 6; k++) next();
  }
  first(im: HTMLImageElement) {
    if (this.canvas.width === im.naturalWidth) return;
    this.canvas.width = im.naturalWidth; this.canvas.height = im.naturalHeight;
    this.ctx.imageSmoothingQuality = 'high';
    this.onReady?.(im);
  }
  autoOn = false;
  // Xoay tự động n khung trong ms mili giây, nhanh dần rồi chậm dần
  auto(n: number, ms: number) {
    const s = this.target, t0 = performance.now(); this.autoOn = true;
    const go = (t: number) => {
      if (!this.autoOn) return;
      const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      this.target = this.cur = s + n * e; this.draw();
      if (p < 1) requestAnimationFrame(go); else this.autoOn = false;
    };
    requestAnimationFrame(go);
  }
  set(t: number) { this.autoOn = false; this.target = t; if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
  jump(t: number) { this.target = this.cur = t; this.draw(); }
  tick = () => {
    const d = this.target - this.cur;
    this.cur = Math.abs(d) < 0.02 ? this.target : this.cur + d * 0.18;
    this.draw();
    this.raf = this.cur !== this.target ? requestAnimationFrame(this.tick) : 0;
  };
  // Vẽ khung gần nhất (không hòa trộn để ảnh luôn sắc nét)
  key = '';
  nearest(f: number) {
    for (let r = 0; r <= this.count / 2; r++) {
      if (this.ok[this.mod(f + r)]) return this.mod(f + r);
      if (this.ok[this.mod(f - r)]) return this.mod(f - r);
    }
    return -1;
  }
  draw() {
    const a = this.nearest(Math.round(this.cur));
    if (a < 0) return;
    const k = String(a);
    if (k === this.key) return;
    this.key = k;
    const { width: w, height: h } = this.canvas;
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.drawImage(this.imgs[a]!, 0, 0, w, h);
    this.drawn = a;
  }
}
