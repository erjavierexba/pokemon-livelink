import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import HeroMainPage from "./HeroMainPage";

vi.mock("./HeroMainPageDesktop", () => ({
  default: () => <div>Desktop Hero</div>,
}));

vi.mock("./HeroMainPageMobile", () => ({
  default: () => <div>Mobile Hero</div>,
}));

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("HeroMainPage", () => {
  it("renders desktop hero when device is not mobile or tablet", () => {
    mockMatchMedia(false);

    render(<HeroMainPage />);

    expect(screen.getByText("Desktop Hero")).toBeInTheDocument();
    expect(screen.queryByText("Mobile Hero")).not.toBeInTheDocument();
  });

  it("renders mobile hero when device is mobile or tablet", () => {
    mockMatchMedia(true);

    render(<HeroMainPage />);

    expect(screen.getByText("Mobile Hero")).toBeInTheDocument();
    expect(screen.queryByText("Desktop Hero")).not.toBeInTheDocument();
  });
});