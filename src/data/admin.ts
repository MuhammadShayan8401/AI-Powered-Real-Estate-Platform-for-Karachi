// ILLUSTRATIVE SAMPLE ADMIN RECORDS.
export interface AdminUser { id: number; name: string; email: string; role: "Buyer" | "Seller" | "Investor"; status: "Active" | "Pending" | "Suspended" }
export const ADMIN_USERS: AdminUser[] = [
  { id: 1, name: "Ayesha K.", email: "ayesha@example.com", role: "Buyer", status: "Active" },
  { id: 2, name: "Hamza R.", email: "hamza@example.com", role: "Investor", status: "Active" },
  { id: 3, name: "Sana M.", email: "sana@example.com", role: "Seller", status: "Pending" },
  { id: 4, name: "Bilal A.", email: "bilal@example.com", role: "Buyer", status: "Suspended" },
];
export const ADMIN_VALUATIONS = [
  { area: "DHA", type: "House", estimate: "PKR 5.1 crore", verdict: "Fair price" },
  { area: "Clifton", type: "Apartment", estimate: "PKR 6.0 crore", verdict: "Overpriced" },
  { area: "PECHS", type: "Apartment", estimate: "PKR 3.8 crore", verdict: "Fair price" },
];
export const DATA_QUALITY = [
  { label: "Complete records", value: 82 }, { label: "Missing area size", value: 11 },
  { label: "Duplicates flagged", value: 5 }, { label: "Outlier prices", value: 2 },
];
export const LISTING_SOURCES = [
  { label: "Manual entry", value: 40 }, { label: "Public dataset (sample)", value: 35 }, { label: "Partner feed (sample)", value: 25 },
];
export const MONTHLY_VALUATIONS = { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], values: [12, 18, 25, 31, 44, 52] };
