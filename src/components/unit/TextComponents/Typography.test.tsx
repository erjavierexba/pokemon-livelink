import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import AppText from "./AppText";
import AppHeader from "./AppHeader";
import AppTrans from "./AppTrans";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  Trans: ({
    i18nKey,
    components,
  }: {
    i18nKey: string;
    components?: Record<string, React.ReactElement>;
  }) => (
    <>
      <span>{i18nKey}</span>
      {components?.bold}
      {components?.italic}
      {components?.underline}
    </>
  ),
}));

describe("AppText", () => {
  it("renders children correctly", () => {
    render(<AppText>Hello world</AppText>);

    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("applies base class", () => {
    render(<AppText>Test</AppText>);

    expect(screen.getByText("Test")).toHaveClass("app-text");
  });

  it("applies bold, italic and underline modifiers", () => {
    render(
      <AppText bold italic underline>
        Styled text
      </AppText>
    );

    const el = screen.getByText("Styled text");

    expect(el).toHaveClass("app-text--bold");
    expect(el).toHaveClass("app-text--italic");
    expect(el).toHaveClass("app-text--underline");
  });

  it("merges custom className", () => {
    render(<AppText className="custom">Text</AppText>);

    const el = screen.getByText("Text");

    expect(el).toHaveClass("app-text");
    expect(el).toHaveClass("custom");
  });
});

describe("AppHeader", () => {
  it("renders correct heading level", () => {
    render(<AppHeader level={3}>Title</AppHeader>);

    const el = screen.getByText("Title");
    expect(el.tagName).toBe("H3");
  });

  it("defaults to h1", () => {
    render(<AppHeader>Title</AppHeader>);

    const el = screen.getByText("Title");
    expect(el.tagName).toBe("H1");
  });

  it("applies base classes", () => {
    render(<AppHeader level={2}>Title</AppHeader>);

    const el = screen.getByText("Title");

    expect(el).toHaveClass("app-header");
    expect(el).toHaveClass("h2");
  });

  it("applies modifiers", () => {
    render(
      <AppHeader level={2} bold italic underline>
        Styled title
      </AppHeader>
    );

    const el = screen.getByText("Styled title");

    expect(el).toHaveClass("app-header--bold");
    expect(el).toHaveClass("app-header--italic");
    expect(el).toHaveClass("app-header--underline");
  });

  it("merges custom className", () => {
    render(<AppHeader className="custom">Title</AppHeader>);

    const el = screen.getByText("Title");

    expect(el).toHaveClass("app-header");
    expect(el).toHaveClass("custom");
  });
});

describe("AppTrans", () => {
  it("renders inside AppText", () => {
    render(<AppTrans i18nKey="Home.intro" />);

    const el = screen.getByText("Home.intro");
    expect(el.parentElement).toHaveClass("app-text");
  });

  it("applies textProps className", () => {
    render(<AppTrans i18nKey="Home.intro" textProps={{ className: "custom" }} />);

    const el = screen.getByText("Home.intro");
    expect(el.parentElement).toHaveClass("app-text");
    expect(el.parentElement).toHaveClass("custom");
  });

  it("renders formatting components", () => {
    render(<AppTrans i18nKey="Home.intro" />);

    expect(document.querySelector(".app-text--bold")).toBeInTheDocument();
    expect(document.querySelector(".app-text--italic")).toBeInTheDocument();
    expect(document.querySelector(".app-text--underline")).toBeInTheDocument();
  });
});