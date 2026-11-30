import { sha256Hex } from "./sha256";

/**
 * FRONTEND-ONLY DEMO ACCOUNTS for the FYP presentation (credentials are listed in the README).
 * Only salted SHA-256 hashes are kept here, so no password appears in source, localStorage or sessionStorage.
 * This is NOT production authentication: anyone can read this bundle. A real backend must replace it.
 */
export const SELLER_EMAIL = "seller@aashiana.demo";
export const ADMIN_EMAIL = "admin@aashiana.demo";
const SELLER_HASH = "0ed25dfb24d5d468821a369d9df316d572b21a68db747d883116b998431a1200";
const ADMIN_HASH = "9d6d784e8f1ae23c390561e3b39e1e8949d91c0248dc26bc200bdb633b5bff0c";

const digest = (email: string, password: string) => sha256Hex(`aashiana-demo-v1:${email.trim().toLowerCase()}:${password}`);
export const isSellerLogin = (email: string, password: string): boolean => email.trim().toLowerCase() === SELLER_EMAIL && digest(email, password) === SELLER_HASH;
export const isAdminLogin = (email: string, password: string): boolean => email.trim().toLowerCase() === ADMIN_EMAIL && digest(email, password) === ADMIN_HASH;
export const isReservedEmail = (email: string): boolean => [SELLER_EMAIL, ADMIN_EMAIL].includes(email.trim().toLowerCase());
