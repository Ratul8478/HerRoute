import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import PostIncidentSupportPage from "./page";

vi.mock("@/features/auth/actions", () => ({
  getCurrentUserAction: vi.fn().mockResolvedValue({
    success: true,
    data: { id: "test-user", displayName: "Test User", email: "test@example.com" },
  }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/support",
}));
vi.mock("@/lib/i18n/LanguageContext", () => ({
  useAppLanguage: vi.fn(),
  LanguageProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { getCurrentUserAction } from "@/features/auth/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const mockGetCurrentUser = vi.mocked(getCurrentUserAction);
const mockUseAppLanguage = vi.mocked(useAppLanguage);

const renderPage = async (
  lang: "bn" | "hi" | "en" = "en",
  titlePattern: RegExp = /Post-Incident Assistance/i
) => {
  mockUseAppLanguage.mockReturnValue({ lang, setLang: vi.fn() } as any);
  render(<PostIncidentSupportPage />);
  await screen.findByRole("heading", { name: titlePattern });
};

describe("Post-Incident Support Page (/support)", async () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentUser.mockResolvedValue({
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in." },
    } as any);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the page title and subtitle", async () => {
    await renderPage("en");
    expect(screen.getByRole("heading", { name: /Post-Incident Assistance/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Verified organizations and services for support after an incident/i)
    ).toBeInTheDocument();
  });

  it("renders services available even without an account", async () => {
    await renderPage("en");
    expect(screen.getByText(/Services available even without an account/i)).toBeInTheDocument();
  });

  it("displays disclaimer stating HerRoute is not a government agency", async () => {
    await renderPage("en");
    expect(screen.getByText(/NOT a government agency/i)).toBeInTheDocument();
    expect(screen.getByText(/dial 112 directly/i)).toBeInTheDocument();
  });

  it("renders organisations across all five categories", async () => {
    await renderPage("en");
    // Women's support
    expect(screen.getAllByText(/West Bengal Commission for Women/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/National Commission for Women/i)).toBeInTheDocument();
    // Legal aid
    expect(screen.getAllByText(/District Legal Services Authority/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/National Legal Services Authority/i)).toBeInTheDocument();
    // Medical
    expect(screen.getByText(/SSKM Hospital/i)).toBeInTheDocument();
    expect(screen.getByText(/National Institute of Mental Health/i)).toBeInTheDocument();
    // NGOs
    expect(screen.getByText(/SNEHA/i)).toBeInTheDocument();
    expect(screen.getByText(/Sakhi One Stop Centre/i)).toBeInTheDocument();
    // Emergency
    expect(screen.getAllByText(/National Emergency Response System \(112\)/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Women in Distress Desk \(1091\)/i)[0]).toBeInTheDocument();
  });

  it("displays all six emergency contact numbers prominently", async () => {
    await renderPage("en");
    expect(screen.getAllByText(/Emergency Contacts/i).length).toBeGreaterThan(0);

    expect(screen.getAllByRole("link", { name: /112/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /1090/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /1091/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /181/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /139/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /108/ }).length).toBeGreaterThan(0);
  });

  it("renders emergency contacts as tel: links", async () => {
    await renderPage("en");
    const links = screen.getAllByRole("link");
    const telLinks = links.filter((l) => (l as HTMLAnchorElement).href.startsWith("tel:"));
    const numbers = telLinks.map((l) => (l as HTMLAnchorElement).href.replace("tel:", ""));
    expect(numbers).toContain("112");
    expect(numbers).toContain("1090");
    expect(numbers).toContain("1091");
    expect(numbers).toContain("181");
    expect(numbers).toContain("139");
    expect(numbers).toContain("108");
  });

  it("renders West Bengal location badge on WB-serving organisations", async () => {
    await renderPage("en");
    const wbCommission = screen.getByText(/West Bengal Commission for Women/i);
    const card = wbCommission.closest(".rounded-\\[14px\\]");
    expect(card).toBeInTheDocument();
    expect(card).toHaveTextContent(/West Bengal/);
  });

  it("has filter tabs for all categories", async () => {
    await renderPage("en");
    expect(screen.getByRole("button", { name: /^All$/ })).toBeInTheDocument();
    expect(screen.getAllByText(/Women's Support Organizations/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Legal Aid/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Medical Assistance/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Verified NGOs & Support Centers/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Emergency Contacts/i).length).toBeGreaterThan(0);
  });

  it("filters organisations when a category tab is clicked", async () => {
    await renderPage("en");
    expect(screen.getByText(/West Bengal Commission for Women/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Medical Assistance/i }));
    expect(screen.getByText(/SSKM Hospital/i)).toBeInTheDocument();
    expect(screen.queryByText(/West Bengal Commission for Women/i)).not.toBeInTheDocument();
  });

  it("has an emergency 112 quick-dial link in the header", async () => {
    await renderPage("en");
    const allLinks = screen.getAllByRole("link", { name: /112/ });
    const telLinks = allLinks.filter(
      (l) => (l as HTMLAnchorElement).href === "tel:112"
    );
    expect(telLinks.length).toBeGreaterThan(0);
  });

  it("renders offline note", async () => {
    await renderPage("en");
    expect(screen.getByText(/Without network, use phone calls/i)).toBeInTheDocument();
  });

  it("renders back to home button", async () => {
    await renderPage("en");
    expect(screen.getByRole("button", { name: /Back to Home/i })).toBeInTheDocument();
  });

  it("renders in Bengali language", async () => {
    await renderPage("bn", /ঘটনার পর সহায়তা/i);
    expect(screen.getAllByText(/ঘটনার পর সহায়তা/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/যাচাইকৃত সংস্থা ও সেবা/i)).toBeInTheDocument();
  });

  it("renders in Hindi language", async () => {
    await renderPage("hi", /घटना के बाद सहायता/i);
    expect(screen.getAllByText(/घटना के बाद सहायता/i)[0]).toBeInTheDocument();
  });
});



