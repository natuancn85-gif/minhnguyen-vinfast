// Điều khiển khối xe lớn đầu trang: tự xoay chậm, kéo để xoay có quán tính,
// cuộn để xoay (trang chủ), đổi màu.
import { Spin, frameTemplate } from './spin360';
import { measure } from './fit';

const TURN_MS = 8000; // tự xoay 1 vòng trong 8 giây

export function initHero(root: HTMLElement) {
  const bike = root.querySelector('.ph-bike') as HTMLElement;
  const tilt = root.querySelector('.ph-tilt') as HTMLElement;
  const img = root.querySelector('.ph-img') as HTMLImageElement;
  const cv = root.querySelector('.ph-cv') as HTMLCanvasElement | null;
  const head = root.querySelector('.ph-head') as HTMLElement | null;
  const cname = root.querySelector('.ph-cname');
  const hint = root.querySelector('.ph-hint') as HTMLElement | null;
  const hint0 = hint?.textContent || '';
  const name0 = (root.querySelector('.ph-br .sw button') as HTMLElement | null)?.dataset.name || '';
  const sd = root.dataset.frames || '';
  const count = Number(root.dataset.count || 0);
  const scrollMode = root.dataset.scroll === '1';
  const is360 = !!sd && count > 1 && !!cv;
  let color = 0;

  // Cỡ ảnh tĩnh: chỉnh để thân xe chiếm cùng một tỉ lệ chiều ngang, ảnh nào cũng to bằng nhau
  let target = 0.66;
  if (is360) measure(sd.replace('{NN}', '01')).then((b) => { if (b) target = b.x1 - b.x0; });
  const sizeStatic = (src: string) => measure(src).then((b) => {
    const k = b ? target / Math.max(0.2, b.x1 - b.x0) : 1;
    img.style.width = `calc(var(--bw) * ${Math.min(1.6, Math.max(0.6, k)).toFixed(3)})`;
  });
  if (!is360) sizeStatic(img.currentSrc || img.src);

  const touched = () => root.classList.add('touched');

  // ---- Xe có bộ ảnh 360° ----
  let spin: Spin | null = null;
  let auto = 0, drag = 0, vel = 0, scrollF = 0, pauseUntil = 0, dragging = false, visible = true, last = 0, raf = 0;
  if (is360) {
    spin = new Spin(cv!, frameTemplate(sd, root.dataset.framesHd, Math.min(980, innerWidth * 0.96))!, count);
    spin.onReady = () => { if (color === 0) { cv!.hidden = false; img.hidden = true; } };
    spin.load();
    const loop = (t: number) => {
      const dt = Math.min(64, last ? t - last : 16); last = t;
      if (!dragging) {
        if (vel) { drag += vel * dt; vel *= Math.pow(0.93, dt / 16); if (Math.abs(vel) < 0.0004) vel = 0; }
        if (t > pauseUntil && !vel) auto += (dt * count) / TURN_MS;
      }
      spin!.target = spin!.cur = auto + drag + scrollF;
      spin!.draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0.05 }).observe(root);
    }
    start();
  }

  // ---- Kéo ----
  let sx = 0, lx = 0, lt = 0, base = 0, rot = 0, back = 0;
  const pxPerFrame = () => (bike.clientWidth * 0.9) / Math.max(1, count);
  bike.addEventListener('pointerdown', (e) => {
    dragging = true; if (!is360 || color === 0) touched(); sx = lx = e.clientX; lt = performance.now(); vel = 0;
    base = is360 ? drag : rot; clearTimeout(back);
    tilt.style.transition = 'none';
    try { bike.setPointerCapture(e.pointerId); } catch {}
  });
  bike.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    if (is360) {
      // Kéo sang phải thì xe quay theo tay
      drag = base - (e.clientX - sx) / pxPerFrame();
      const dtm = Math.max(1, now - lt);
      vel = (-(e.clientX - lx) / pxPerFrame()) / dtm;
    } else {
      rot = Math.max(-45, Math.min(45, base + (e.clientX - sx) / 4));
      tilt.style.transform = `rotateY(${rot}deg)`;
    }
    lx = e.clientX; lt = now;
  });
  const end = () => {
    if (!dragging) return; dragging = false;
    if (performance.now() - lt > 80) vel = 0;
    pauseUntil = performance.now() + 2500;
    if (!is360) {
      back = window.setTimeout(() => { tilt.style.transition = 'transform 1s cubic-bezier(.2,.8,.2,1)'; rot = 0; tilt.style.transform = ''; }, 1000);
    }
  };
  bike.addEventListener('pointerup', end);
  bike.addEventListener('pointercancel', end);
  bike.addEventListener('lostpointercapture', end);

  // ---- Cuộn (trang chủ) ----
  if (scrollMode) {
    const render = () => {
      const r = root.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      scrollF = p * count;
      if (head) head.style.opacity = String(Math.max(0, 1 - p * 3.2));
      root.style.setProperty('--sc', String(1 + p * 0.22));
      root.style.setProperty('--ty', `${6 - p * 10}vh`);
      root.classList.toggle('ph2', p > 0.28);
    };
    let q = false;
    addEventListener('scroll', () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; render(); }); }, { passive: true });
    render();
  }

  // ---- Đổi màu ----
  root.querySelectorAll<HTMLButtonElement>('.ph-br .sw button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.ph-br .sw button').forEach((x) => x.classList.toggle('on', x === b));
    if (cname) cname.textContent = b.dataset.name || '';
    color = Number(b.dataset.i);
    root.dispatchEvent(new CustomEvent('hero:color', { detail: color, bubbles: true }));
    if (hint) {
      // Chỉ màu đầu có bộ ảnh xoay 360°, báo rõ cho khách khi chọn màu khác
      hint.textContent = is360 && color !== 0 ? `Màu này chưa có ảnh 360°. Chọn ${name0} để xoay` : hint0;
      root.classList.remove('touched');
    }
    if (is360 && color === 0 && spin && spin.drawn >= 0) { img.hidden = true; cv!.hidden = false; return; }
    const src = b.dataset.img!;
    sizeStatic(src).then(() => {
      img.removeAttribute('srcset'); img.src = src; img.hidden = false; if (cv) cv.hidden = true;
    });
  }));
}
