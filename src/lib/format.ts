export const vnd = (n: number) => n.toLocaleString('vi-VN') + ' đ';
export const priceText = (d: { price?: number; salePrice?: number }) => {
  const v = d.salePrice ?? d.price;
  return v ? vnd(v) : 'Liên hệ';
};
export const fmtDate = (d: Date) => d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
