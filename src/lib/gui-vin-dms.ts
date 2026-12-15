// Gửi các form của trang (tư vấn, đặt xe, giỏ hàng) vào phần mềm quản lý vin-dms thành "khách online".
// Trang chạy cùng tên miền với lối /api/v1/shop/* (máy chủ chuyển tiếp sang vin-dms), nên không cần CORS.
// vin-dms tự chống gửi dồn (theo số điện thoại và theo mạng) và bỏ qua máy tự động điền ô ẩn.

const API = '/api/v1/shop';

/** Loại yêu cầu theo tên form: đặt xe / giỏ hàng là giữ xe, còn lại là tư vấn. */
const KIND: Record<string, 'consult' | 'test_ride' | 'hold'> = {
  'tu-van': 'consult',
  'lai-thu': 'test_ride',
  'dat-hang': 'hold',
  'gio-hang': 'hold',
};

/** Tên ô trên trang → chữ ghi vào phần ghi chú cho nhân viên đọc. */
const NHAN: Record<string, string> = {
  'dong-xe': 'Dòng xe',
  'san-pham': 'Xe',
  'khu-vuc': 'Khu vực',
  'dia-chi': 'Địa chỉ',
  'thanh-toan': 'Thanh toán',
  'don-hang': 'Đơn',
  'ghi-chu': 'Ghi chú',
};

let branchId: Promise<string | null> | null = null;
function layCuaHang() {
  branchId ??= fetch(`${API}/branches`)
    .then((r) => (r.ok ? r.json() : []))
    .then((l: { id: string }[]) => l[0]?.id ?? null)
    .catch(() => null);
  return branchId;
}

function baoLoi(form: HTMLFormElement, text: string) {
  let el = form.querySelector<HTMLElement>('.vindms-loi');
  if (!el) {
    el = document.createElement('p');
    el.className = 'vindms-loi';
    el.setAttribute('role', 'alert');
    el.style.cssText = 'grid-column:1/-1;margin:0;color:#c0392b;font-size:14px';
    form.appendChild(el);
  }
  el.textContent = text;
}

document.addEventListener('submit', async (ev) => {
  const form = ev.target;
  if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-vindms')) return;
  ev.preventDefault();
  const nut = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (nut?.disabled) return;
  const f = new FormData(form);
  const v = (k: string) => String(f.get(k) ?? '').trim();
  const kind = KIND[form.dataset.vindms || form.name] ?? 'consult';

  const ghiChu = ['Từ web vinfastminhnguyen.com'];
  for (const [k, nhan] of Object.entries(NHAN)) if (v(k)) ghiChu.push(`${nhan}: ${v(k)}`);
  let note = ghiChu.join('. ');
  if (note.length > 500) note = note.slice(0, 497) + '...';

  if (nut) nut.disabled = true;
  try {
    const id = await layCuaHang();
    if (!id) throw new Error('Chưa gửi được. Anh/chị vui lòng gọi cửa hàng.');
    const r = await fetch(`${API}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ branchId: id, kind, name: v('ho-ten'), phone: v('so-dien-thoai'), note, consent: true, website: v('bot-field') }),
    });
    // 429 vì số này đã gửi trong ngày: cửa hàng đã có thông tin, coi như đã nhận.
    const body = await r.json().catch(() => ({}));
    if (!r.ok && !(r.status === 429 && body?.code === 'SHOP_TOO_MANY')) throw new Error(body?.message || 'Chưa gửi được. Anh/chị thử lại hoặc gọi cửa hàng.');
    form.dispatchEvent(new CustomEvent('vindms:sent'));
    location.href = '/cam-on/';
  } catch (e) {
    baoLoi(form, e instanceof Error ? e.message : String(e));
    if (nut) nut.disabled = false;
  }
});
