import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import AppCard from "./AppCard";

describe("AppCard", () => {
  it("renders children correctly", () => {
    render(
      <AppCard variant="primary">
        <span>Card content</span>
      </AppCard>
    );

    expect(screen.getByText("Card content")).toBeInTheDocument();
  });

  it("applies base class", () => {
    render(<AppCard variant="primary">Test</AppCard>);

    const el = screen.getByText("Test");
    expect(el).toHaveClass("app-card");
  });

  it("applies primary variant class", () => {
    render(<AppCard variant="primary">Test</AppCard>);

    const el = screen.getByText("Test");
    expect(el).toHaveClass("app-card--primary");
  });

  it("applies secondary variant class", () => {
    render(<AppCard variant="secondary">Test</AppCard>);

    const el = screen.getByText("Test");
    expect(el).toHaveClass("app-card--secondary");
  });

  it("merges custom className", () => {
    render(
      <AppCard variant="primary" className="custom-class">
        Test
      </AppCard>
    );

    const el = screen.getByText("Test");

    expect(el).toHaveClass("app-card");
    expect(el).toHaveClass("custom-class");
  });

  it("forwards HTML props", () => {
    render(
      <AppCard variant="primary" id="my-card" data-testid="card">
        Test
      </AppCard>
    );

    const el = screen.getByTestId("card");

    expect(el).toHaveAttribute("id", "my-card");
  });
});