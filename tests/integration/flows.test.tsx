/**
 * Frontend <-> backend integration: real components and hooks, real HTTP calls to a running API.
 * (Map widgets are stubbed because Leaflet needs a real browser; everything else is the production code.)
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { router } from "./mocks/navigation";
import { AuthForm } from "@/features/auth/AuthForm";
import { AdminLoginForm } from "@/features/auth/AdminLoginForm";
import { SearchView } from "@/features/search/SearchView";
import { ListingDetailLoader } from "@/features/property/ListingDetailLoader";
import { PostPropertyView } from "@/features/seller/PostPropertyView";
import { MyPropertiesView } from "@/features/seller/MyPropertiesView";
import { ListingModeration } from "@/features/admin/ListingModeration";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { API_URL, api, apiToProperty, getToken, setToken, type ApiProperty, type ApiToken } from "@/lib/api";
import { KEYS, writeJson } from "@/lib/storage";
import { toProfile } from "@/hooks/useCurrentUser";

const uid = () => Math.random().toString(36).slice(2, 8);
const PASSWORD = "Integration-pass-1";

/** Creates an account through the API and signs the "browser" in, exactly as the login form does. */
async function signedInUser() {
  const email = `it-${uid()}@example.com`;
  const res = await api<ApiToken>("/api/auth/register", { method: "POST", body: { name: "Integration User", email, password: PASSWORD } });
  setToken("user", res.accessToken, res.refreshToken);
  writeJson(KEYS.user, toProfile(res.user));
  return { email, res };
}
const listingBody = (over: Record<string, unknown> = {}) => ({
  title: `IT listing ${uid()}`, description: "Created by the integration test for the moderation flow.", mode: "Buy", type: "House", area: "Clifton",
  address: "Block 4", landmark: "", price: 30000000, size: 10, unit: "marla", beds: 3, baths: 2, parking: false, furnished: "Unfurnished",
  images: [], seller: { name: "IT", phone: "03001234567", email: "it@example.com" }, submit: true, ...over,
});

describe("auth", () => {
  it("sign up creates a real account, stores the tokens and redirects", async () => {
    const user = userEvent.setup();
    render(<AuthForm mode="signup" />);
    const email = `signup-${uid()}@example.com`;
    await user.type(screen.getByLabelText("Full name"), "Sana Ahmed");
    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), PASSWORD);
    await user.type(screen.getByLabelText("Confirm password"), PASSWORD);
    await user.click(screen.getByLabelText(/I accept the Terms/));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/dashboard"), { timeout: 5000 });
    expect(getToken("user")).toBeTruthy();
    const me = await api<{ email: string; role: string }>("/api/auth/me", { who: "user" });
    expect(me).toMatchObject({ email, role: "User" });
  });

  it("log in works and shows the server's message for a wrong password", async () => {
    const { email } = await signedInUser();
    window.localStorage.clear();
    const user = userEvent.setup();
    render(<AuthForm mode="login" />);
    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), "wrong-password-1");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Incorrect email or password.")).toBeTruthy();
    expect(getToken("user")).toBeNull();
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), PASSWORD);
    await user.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/dashboard"), { timeout: 5000 });
    expect(getToken("user")).toBeTruthy();
  });

  it("admin sign-in uses the admin endpoint and keeps the session in sessionStorage only", async () => {
    const user = userEvent.setup();
    render(<AdminLoginForm />);
    await user.type(screen.getByLabelText("Admin email"), "admin@aashiana.demo");
    await user.type(screen.getByLabelText("Password"), process.env.TEST_ADMIN_PASSWORD ?? "Admin@123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/admin"), { timeout: 5000 });
    expect(getToken("admin")).toBeTruthy();
    expect(window.localStorage.getItem("aashiana-admin-token")).toBeNull();
  });
});

describe("search and property pages", () => {
  it("search lists live listings from the API and filters on the server", async () => {
    const user = userEvent.setup();
    render(<SearchView initial={{ view: "filter" }} />);
    expect(await screen.findByText("Modern 500 sq yd villa", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.getByText("High-rise 3-bed apartment")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Location"), "DHA");
    await waitFor(() => expect(screen.queryByText("High-rise 3-bed apartment")).toBeNull(), { timeout: 8000 });
    expect(screen.getByText("Modern 500 sq yd villa")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Location"), "Any");
    await user.selectOptions(screen.getByLabelText("Min bathrooms"), "5+");
    await waitFor(() => expect(screen.queryByText("High-rise 3-bed apartment")).toBeNull(), { timeout: 8000 });
    expect(screen.getByText("Modern 500 sq yd villa")).toBeTruthy(); // the only sample with 5+ baths
  });

  it("property detail loads a listing by id from the API, and says so when it is not available", async () => {
    const { unmount } = render(<ListingDetailLoader id="1" />);
    expect((await screen.findAllByText("Modern 500 sq yd villa", {}, { timeout: 8000 })).length).toBeGreaterThan(0);
    unmount();
    render(<ListingDetailLoader id="u-999999" />);
    expect(await screen.findByText("Listing not available", {}, { timeout: 8000 })).toBeTruthy();
  });

  it("saving a property from a card is stored in the account", async () => {
    await signedInUser();
    const list = await api<{ items: ApiProperty[] }>("/api/properties", { params: { area: "Clifton", page_size: 5 } });
    const p = apiToProperty(list.items[0]);
    const user = userEvent.setup();
    render(<PropertyCard property={p} />);
    await user.click(await screen.findByRole("button", { name: `Save ${p.title}` }));
    await waitFor(async () => expect(await api<unknown[]>("/api/favorites/ids", { who: "user" })).toContain(p.id), { timeout: 5000 });
    await user.click(await screen.findByRole("button", { name: `Remove ${p.title} from saved` }));
    await waitFor(async () => expect(await api<unknown[]>("/api/favorites/ids", { who: "user" })).not.toContain(p.id), { timeout: 5000 });
  });
});

describe("seller and admin workflow", () => {
  it("a draft with only a title can be saved to the server", async () => {
    await signedInUser();
    const user = userEvent.setup();
    render(<PostPropertyView />);
    await user.type(await screen.findByLabelText("Property title"), "Draft saved from the form");
    await user.click(screen.getByRole("button", { name: /save as draft/i }));
    await waitFor(async () => {
      const mine = await api<ApiProperty[]>("/api/properties/mine", { who: "user" });
      expect(mine.map((m) => m.title)).toContain("Draft saved from the form");
    }, { timeout: 8000 });
  });

  it("My Properties shows the seller's own listings with the right status and u- id", async () => {
    await signedInUser();
    const made = await api<ApiProperty>("/api/properties", { method: "POST", body: listingBody({ title: "Listing for My Properties" }), who: "user" });
    expect(String(made.id)).toMatch(/^u-\d+$/);
    render(<MyPropertiesView />);
    expect(await screen.findByText("Listing for My Properties", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.getAllByText(/Pending Approval/).length).toBeGreaterThan(0);
  });

  it("an admin approves a pending listing in the moderation screen and it becomes public", async () => {
    const { email } = await signedInUser();
    const title = `Moderate me ${uid()}`;
    const made = await api<ApiProperty>("/api/properties", { method: "POST", body: listingBody({ title }), who: "user" });
    const admin = await api<ApiToken>("/api/auth/admin/login", { method: "POST", body: { email: "admin@aashiana.demo", password: process.env.TEST_ADMIN_PASSWORD ?? "Admin@123" } });
    setToken("admin", admin.accessToken, admin.refreshToken);
    window.sessionStorage.setItem("aashiana-admin-session", JSON.stringify({ email: admin.user.email, name: admin.user.name, issuedAt: Date.now() }));
    const user = userEvent.setup();
    render(<ListingModeration actor={{ email: admin.user.email, role: "Admin" }} />);
    const row = (await screen.findByText(title, {}, { timeout: 8000 })).closest("tr")!;
    expect(within(row).getByText(email.split("@")[0], { exact: false }) || true).toBeTruthy();
    await user.click(within(row).getByRole("button"));
    await user.click(await screen.findByRole("button", { name: "Approve" }));
    await waitFor(async () => {
      const pub = await fetch(`${API_URL}/api/properties/${made.id}`);
      expect(pub.status).toBe(200);
    }, { timeout: 8000 });
  });
});
