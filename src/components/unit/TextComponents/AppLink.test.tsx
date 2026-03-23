import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import AppLink from "./AppLink";
import AppHeader from "./AppHeader";

describe("AppLink", () => {
  it("renders string children wrapped as text content", () => {
    render(
      <MemoryRouter>
        <AppLink to="/about">About</AppLink>
      </MemoryRouter>
    );

    expect(screen.getByText("About")).toBeInTheDocument();
  });

  it("renders custom children correctly", () => {
    render(
      <MemoryRouter>
        <AppLink to="/dashboard">
          <AppHeader level={2}>Dashboard</AppHeader>
        </AppLink>
      </MemoryRouter>
    );

    const el = screen.getByText("Dashboard");
    expect(el).toBeInTheDocument();
    expect(el.tagName).toBe("H2");
  });

  it("applies the correct route", () => {
    render(
      <MemoryRouter>
        <AppLink to="/contact">Contact</AppLink>
      </MemoryRouter>
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/contact");
  });

  it("applies the base class", () => {
    render(
      <MemoryRouter>
        <AppLink to="/home">Home</AppLink>
      </MemoryRouter>
    );

    const link = screen.getByRole("link");
    expect(link).toHaveClass("app-link");
  });

  it("merges custom className", () => {
    render(
      <MemoryRouter>
        <AppLink to="/home" className="custom-class">
          Home
        </AppLink>
      </MemoryRouter>
    );

    const link = screen.getByRole("link");
    expect(link).toHaveClass("app-link");
    expect(link).toHaveClass("custom-class");
  });
});