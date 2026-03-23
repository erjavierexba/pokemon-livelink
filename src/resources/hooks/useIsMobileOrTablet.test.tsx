import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import useIsMobileOrTablet from "./useIsMobileOrTablet";

describe("useIsMobileOrTablet", () => {
  it("returns true when matchMedia matches", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      })),
    });

    const { result } = renderHook(() => useIsMobileOrTablet(1024));

    expect(result.current).toBe(true);
  });

  it("returns false when matchMedia does not match", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      })),
    });

    const { result } = renderHook(() => useIsMobileOrTablet(1024));

    expect(result.current).toBe(false);
  });

  it("updates when media query changes", () => {
    let listener: ((event: MediaQueryListEvent) => void) | null = null;

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: (_: string, cb: (event: MediaQueryListEvent) => void) => {
          listener = cb;
        },
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      })),
    });

    const { result } = renderHook(() => useIsMobileOrTablet(1024));

    expect(result.current).toBe(false);

    act(() => {
      listener?.({ matches: true } as MediaQueryListEvent);
    });

    expect(result.current).toBe(true);
  });
});