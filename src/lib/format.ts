export const vnd = (n: number) => n.toLocaleString('vi-VN') + ' đ';
export const priceText = (d: { price?: number; salePrice?: number }) => {
  const v = d.salePrice ?? d.price;
  return v ? vnd(v) : 'Liên hệ';
};
export const fmtDate = (d: Date) => d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Tách "70 km/h" -> { n: "70", u: "km/h" }, "160 km/lần sạc" -> { n: "160", u: "km" }
export const splitSpec = (v?: string) => {
  const m = v?.match(/^\s*([\d.,]+)\s*(\S*)/);
  return m ? { n: m[1], u: m[2].replace(/\/l.*$/i, '') } : null;
};
