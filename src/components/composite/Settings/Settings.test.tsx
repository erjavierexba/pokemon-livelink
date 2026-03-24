import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Settings from "./Settings";
import type { JSX } from "react";

const mockChangeLanguage = vi.fn();

const mockGetStoredTheme = vi.fn();
const mockGetStoredLanguage = vi.fn();
const mockSetStoredTheme = vi.fn();
const mockApplyTheme = vi.fn();
const mockSetStoredLanguage = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "Settings.title": "Settings",
        "Settings.subtitle": "Manage your preferences",
        "Settings.preferences": "Preferences",
        "Settings.theme.label": "Theme",
        "Settings.theme.light": "Light",
        "Settings.theme.dark": "Dark",
        "Settings.language.label": "Language",
        "Settings.language.english": "English",
        "Settings.language.spanish": "Spanish",
      };

      return translations[key] ?? key;
    },
    i18n: {
      changeLanguage: mockChangeLanguage,
    },
  }),
}));

vi.mock("../../../resources/config/preferences", () => ({
  getStoredTheme: () => mockGetStoredTheme(),
  getStoredLanguage: () => mockGetStoredLanguage(),
  setStoredTheme: (value: string) => mockSetStoredTheme(value),
  applyTheme: (value: string) => mockApplyTheme(value),
  setStoredLanguage: (value: string) => mockSetStoredLanguage(value),
}));

vi.mock("../../unit/TextComponents/AppTittle", () => ({
  default: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}));

vi.mock("../../unit/TextComponents/AppHeader", () => ({
  default: ({
    children,
    level,
    className,
  }: {
    children: React.ReactNode;
    level: number;
    className?: string;
  }) => {
    const Tag = `h${level}` as keyof JSX.IntrinsicElements;
    return <Tag className={className}>{children}</Tag>;
  },
}));

vi.mock("../../unit/TextComponents/AppText", () => ({
  default: ({
    children,
    className,
    bold,
  }: {
    children: React.ReactNode;
    className?: string;
    bold?: boolean;
  }) => (
    <span className={className} data-bold={bold ? "true" : "false"}>
      {children}
    </span>
  ),
}));

describe("Settings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetStoredTheme.mockReturnValue("light");
    mockGetStoredLanguage.mockReturnValue("en");
    mockChangeLanguage.mockResolvedValue(undefined);
  });

  it("renders page title, subtitle and preferences section", () => {
    render(<Settings />);

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Manage your preferences")).toBeInTheDocument();
    expect(screen.getByText("Preferences")).toBeInTheDocument();
  });

  it("renders theme and language selects with stored initial values", () => {
    mockGetStoredTheme.mockReturnValue("dark");
    mockGetStoredLanguage.mockReturnValue("es");

    render(<Settings />);

    expect(screen.getByLabelText("Theme")).toHaveValue("dark");
    expect(screen.getByLabelText("Language")).toHaveValue("es");
  });

  it("renders all theme and language options", () => {
    render(<Settings />);

    expect(screen.getByRole("option", { name: "Light" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Dark" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "English" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Spanish" })).toBeInTheDocument();
  });

  it("changes theme and calls preference helpers", () => {
    render(<Settings />);

    const themeSelect = screen.getByLabelText("Theme");
    fireEvent.change(themeSelect, { target: { value: "dark" } });

    expect(themeSelect).toHaveValue("dark");
    expect(mockSetStoredTheme).toHaveBeenCalledTimes(1);
    expect(mockSetStoredTheme).toHaveBeenCalledWith("dark");
    expect(mockApplyTheme).toHaveBeenCalledTimes(1);
    expect(mockApplyTheme).toHaveBeenCalledWith("dark");
  });

  it("changes language and calls storage plus i18n changeLanguage", () => {
    render(<Settings />);

    const languageSelect = screen.getByLabelText("Language");
    fireEvent.change(languageSelect, { target: { value: "es" } });

    expect(languageSelect).toHaveValue("es");
    expect(mockSetStoredLanguage).toHaveBeenCalledTimes(1);
    expect(mockSetStoredLanguage).toHaveBeenCalledWith("es");
    expect(mockChangeLanguage).toHaveBeenCalledTimes(1);
    expect(mockChangeLanguage).toHaveBeenCalledWith("es");
  });

  it("passes bold=true to the label texts", () => {
    render(<Settings />);

    const themeLabelText = screen.getByText("Theme");
    const languageLabelText = screen.getByText("Language");

    expect(themeLabelText).toHaveAttribute("data-bold", "true");
    expect(languageLabelText).toHaveAttribute("data-bold", "true");
  });

  it("calls stored preference getters on render", () => {
    render(<Settings />);

    expect(mockGetStoredTheme).toHaveBeenCalledTimes(1);
    expect(mockGetStoredLanguage).toHaveBeenCalledTimes(1);
  });
});