import type { ProductCardProps } from "@yuhpapayuh/lab-ds";

/**
 * break-ui fixtures. Each worst-case value is something a real user or API
 * could produce. No limits exist anywhere in packages/ui (no schema, no
 * maxLength), so long values are "long but believable".
 */

// ---------- Badge: status column of a member list ----------

export type Member = {
  name: string;
  email: string;
  status: string;
  variant: "default" | "secondary" | "outline" | "destructive";
};

export const demoMembers: Member[] = [
  { name: "Jane Doe", email: "jane@acme.com", status: "Active", variant: "default" },
  { name: "John Smith", email: "john@acme.com", status: "Invited", variant: "secondary" },
  { name: "Ana Lee", email: "ana@acme.com", status: "Expired", variant: "destructive" },
];

export const worstMembers: Member[] = [
  {
    name: "Aleksandra Wiśniewska-Kowalczyk",
    email: "aleksandra@example.com",
    status: "Invitation expired 12 days ago",
    variant: "destructive",
  },
  {
    name: "Bartholomew Fitzgerald",
    email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    status: "Benachrichtigungseinstellungen",
    variant: "outline",
  },
  { name: "Jo", email: "a@b.test", status: "รอการยืนยันอีเมล", variant: "secondary" },
  { name: "Đặng Thị Ngọc Hân", email: "han@example.org", status: "Đã hết hạn lời mời", variant: "default" },
  { name: "王秀英", email: "wang@example.test", status: "已过期", variant: "secondary" },
  { name: "Seán O'Brien-Ó Súilleabháin", email: "sean@example.com", status: "", variant: "outline" },
];

export const worstTags = [
  "design",
  "frontend",
  "q3",
  "urgent",
  "needs-review",
  "customer-feedback-from-enterprise-onboarding",
  "ปั้นแบรนด์",
  "a11y",
  "dark-mode",
  "i18n",
  "billing",
  "1,284",
];

export const hugeMembers: Member[] = Array.from({ length: 1000 }, (_, i) => ({
  ...worstMembers[i % worstMembers.length]!,
  email: `member${i + 1}@example.com`,
}));

// ---------- Button: dialog footer and toolbar labels ----------

export type ButtonSet = { cancel: string; confirm: string; toolbar: string[] };

export const demoButtons: ButtonSet = {
  cancel: "Cancel",
  confirm: "Save",
  toolbar: ["New", "Share", "Export"],
};

export const worstButtons: ButtonSet = {
  cancel: "Abbrechen",
  confirm: "Paramètres de confidentialité et de sécurité",
  toolbar: [
    "Benachrichtigungseinstellungen",
    "บันทึกการตั้งค่าการแจ้งเตือน",
    "Lưu cài đặt thông báo",
    "Delete 1,284 items",
  ],
};

export const oneButtons: ButtonSet = {
  cancel: "Cancel",
  confirm: "Delete 1 item",
  toolbar: ["OK"],
};

// ---------- ProductCard: catalog grid ----------

export type Product = Pick<
  ProductCardProps,
  "image" | "productName" | "brandName" | "price" | "currency" | "locale"
> & {
  imageAlt?: string;
};

const demoImage = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600";

function svg(width: number, height: number, fill: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${fill}"/><circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) / 3}" fill="#fff"/></svg>`,
  )}`;
}

// Dark logo on a transparent background: invisible on a dark card.
const transparentDarkLogo = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><text x="50%" y="55%" text-anchor="middle" font-family="sans-serif" font-size="80" font-weight="700" fill="#111">ACME</text></svg>`,
)}`;

export const demoProducts: Product[] = [
  { image: demoImage, productName: "Trail Runner", brandName: "Acme", price: 129.5, currency: "USD" },
  { image: demoImage, productName: "Road Racer", brandName: "Acme", price: 99, currency: "USD" },
  { image: demoImage, productName: "City Walker", brandName: "Acme", price: 89, currency: "USD" },
  { image: demoImage, productName: "Hill Climber", brandName: "Acme", price: 149, currency: "USD" },
];

export const worstProducts: Product[] = [
  {
    image: demoImage,
    productName: "Trail Runner Pro Waterproof Edition with Extra Cushioning and Reflective Heel Tab, Wide Fit",
    brandName: "Acme",
    price: 129.5,
    currency: "USD",
  },
  {
    image: "https://example.invalid/products/missing-hero.jpg",
    productName: "Road Racer",
    brandName: "Maison Kitsuné × Ader Error Collaboration",
    price: 12345678.9,
    currency: "USD",
  },
  {
    image: svg(4000, 200, "#4f46e5"),
    productName: "รองเท้าวิ่งเทรลกันน้ำ รุ่นพิเศษ ปี ๒๕๖๙ พื้นนุ่มพิเศษ ใส่สบายทั้งวัน",
    brandName: "ไนกี้ ประเทศไทย",
    price: 4590,
    currency: "THB",
    locale: "th-TH",
  },
  {
    image: svg(200, 4000, "#059669"),
    productName: "XR-2000-WATERPROOF-GORETEX-MIDNIGHTBLUE-EU44",
    brandName: "",
    price: 0,
    currency: "USD",
  },
  {
    image: transparentDarkLogo,
    productName: "Giày chạy bộ Đặng Thị — phiên bản giới hạn",
    brandName: "Ấn Độ Dương",
    price: 1280000,
    currency: "VND",
  },
  {
    image: demoImage,
    productName: "J",
    brandName: "A",
    price: -42.5,
    currency: "USD",
  },
  {
    image: demoImage,
    productName: "Price not set yet (API returned null)",
    brandName: "Acme",
    // The API returns null for a product with no price yet.
    price: null,
    currency: "USD",
  },
  {
    image: demoImage,
    productName: "<b>Bold</b> &amp; **markdown** name",
    brandName: "Acme",
    price: 0.1 + 0.2,
    currency: "JPY",
  },
];

export const hugeProducts: Product[] = Array.from({ length: 1000 }, (_, i) => ({
  ...worstProducts[i % worstProducts.length]!,
  productName: `${worstProducts[i % worstProducts.length]!.productName} #${i + 1}`,
}));
