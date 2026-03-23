import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import Header from "./Header";

vi.mock("./HeaderDesktop", () => ({
  default: () => <div>Desktop Header</div>,
}));

vi.mock("./HeaderMobile", () => ({
  default: () => <div>Mobile Header</div>,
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

describe("Header", () => {
  it("renders desktop header when device is not mobile or tablet", () => {
    mockMatchMedia(false);

    render(<Header />);

    expect(screen.getByText("Desktop Header")).toBeInTheDocument();
    expect(screen.queryByText("Mobile Header")).not.toBeInTheDocument();
  });

  it("renders mobile header when device is mobile or tablet", () => {
    mockMatchMedia(true);

    render(<Header />);

    expect(screen.getByText("Mobile Header")).toBeInTheDocument();
    expect(screen.queryByText("Desktop Header")).not.toBeInTheDocument();
  });
});