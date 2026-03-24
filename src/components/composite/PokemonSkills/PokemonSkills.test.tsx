import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PokemonSkills from "./PokemonSkills";

const mockUsePokemonSkills = vi.fn();
const mockUseIsMobileOrTablet = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "PokemonSkills.title": "Pokemon skills",
        "PokemonSkills.subtitle": "Browse all available skills",
        "PokemonSkills.loading": "Loading...",
        "PokemonSkills.empty": "No skills found",
        "PokemonSkills.previous": "Previous",
        "PokemonSkills.next": "Next",
        "PokemonSkills.unknownError": "Unknown error",
      };

      if (key === "PokemonSkills.error") {
        return `Error: ${options?.message}`;
      }

      if (key === "PokemonSkills.pageIndicator") {
        return `Page ${options?.current} of ${options?.total}`;
      }

      return translations[key] ?? key;
    },
  }),
}));

vi.mock("../../../resources/hooks/usePokemonSkills", () => ({
  usePokemonSkills: (limit: number, offset: number) =>
    mockUsePokemonSkills(limit, offset),
}));

vi.mock("../../../resources/hooks/useIsMobileOrTablet", () => ({
  default: (breakpoint: number) => mockUseIsMobileOrTablet(breakpoint),
}));

vi.mock("../../unit/TextComponents/AppText", () => ({
  default: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <p className={className}>{children}</p>,
}));

vi.mock("../../unit/TextComponents/AppTittle", () => ({
  default: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));

vi.mock("../PokemonSkillDetail/PokemonSkillDetail", () => ({
  default: ({
    skill,
  }: {
    skill: { id: number; displayName: string } | null;
  }) => <div>{skill ? `Detail: ${skill.displayName}` : "Detail: empty"}</div>,
}));

vi.mock("../PokemonSkillsList/PokemonSkillsList", () => ({
  default: ({
    skills,
    selectedSkillId,
    onSelectSkill,
  }: {
    skills: Array<{ id: number; displayName: string }>;
    selectedSkillId: number | null;
    onSelectSkill: (id: number) => void;
  }) => (
    <div>
      <div>{`Selected: ${selectedSkillId ?? "none"}`}</div>
      {skills.map((skill) => (
        <button
          key={skill.id}
          type="button"
          onClick={() => onSelectSkill(skill.id)}
        >
          {skill.displayName}
        </button>
      ))}
    </div>
  ),
}));

describe("PokemonSkills", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseIsMobileOrTablet.mockReturnValue(false);

    mockUsePokemonSkills.mockReturnValue({
      data: {
        count: 2,
        items: [
          { id: 1, displayName: "Overgrow", description: "Grass boost" },
          { id: 2, displayName: "Blaze", description: "Fire boost" },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      isFetching: false,
    });
  });

  it("renders title and subtitle", () => {
    render(<PokemonSkills />);

    expect(screen.getByText("Pokemon skills")).toBeInTheDocument();
    expect(screen.getByText("Browse all available skills")).toBeInTheDocument();
  });

  it("shows loading state when there is no data and is loading", () => {
    mockUsePokemonSkills.mockReturnValue({
      data: null,
      isLoading: true,
      isError: false,
      error: null,
      isFetching: false,
    });

    render(<PokemonSkills />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows empty state when there is no data and is not loading", () => {
    mockUsePokemonSkills.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      error: null,
      isFetching: false,
    });

    render(<PokemonSkills />);

    expect(screen.getByText("No skills found")).toBeInTheDocument();
  });

  it("shows error message when hook returns an error", () => {
    mockUsePokemonSkills.mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      error: new Error("Boom"),
      isFetching: false,
    });

    render(<PokemonSkills />);

    expect(screen.getByText("Error: Boom")).toBeInTheDocument();
  });

  it("shows unknown error when error is not an Error instance", () => {
    mockUsePokemonSkills.mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      error: "weird error",
      isFetching: false,
    });

    render(<PokemonSkills />);

    expect(screen.getByText("Error: Unknown error")).toBeInTheDocument();
  });

  it("renders pagination, list and detail when data exists", () => {
    render(<PokemonSkills />);

    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    expect(screen.getByText("Overgrow")).toBeInTheDocument();
    expect(screen.getByText("Blaze")).toBeInTheDocument();
    expect(screen.getByText("Detail: Overgrow")).toBeInTheDocument();
  });

  it("disables previous button on first page", () => {
    render(<PokemonSkills />);

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });

  it("disables next button when current page is the last page", () => {
    render(<PokemonSkills />);

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("changes selected skill when clicking on another skill", () => {
    render(<PokemonSkills />);

    fireEvent.click(screen.getByRole("button", { name: "Blaze" }));

    expect(screen.getByText("Detail: Blaze")).toBeInTheDocument();
    expect(screen.getByText("Selected: 2")).toBeInTheDocument();
  });

  it("keeps the selected skill if it still exists after rerender", () => {
    const firstResponse = {
      data: {
        count: 2,
        items: [
          { id: 1, displayName: "Overgrow", description: "Grass boost" },
          { id: 2, displayName: "Blaze", description: "Fire boost" },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      isFetching: false,
    };

    mockUsePokemonSkills.mockReturnValue(firstResponse);

    const { rerender } = render(<PokemonSkills />);

    fireEvent.click(screen.getByRole("button", { name: "Blaze" }));
    expect(screen.getByText("Detail: Blaze")).toBeInTheDocument();

    mockUsePokemonSkills.mockReturnValue({
      ...firstResponse,
      data: {
        count: 2,
        items: [
          { id: 2, displayName: "Blaze", description: "Fire boost" },
          { id: 3, displayName: "Torrent", description: "Water boost" },
        ],
      },
    });

    rerender(<PokemonSkills />);

    expect(screen.getByText("Detail: Blaze")).toBeInTheDocument();
    expect(screen.getByText("Selected: 2")).toBeInTheDocument();
  });

  it("selects the first skill when current selected skill no longer exists", () => {
    const firstResponse = {
      data: {
        count: 2,
        items: [
          { id: 1, displayName: "Overgrow", description: "Grass boost" },
          { id: 2, displayName: "Blaze", description: "Fire boost" },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      isFetching: false,
    };

    mockUsePokemonSkills.mockReturnValue(firstResponse);

    const { rerender } = render(<PokemonSkills />);

    fireEvent.click(screen.getByRole("button", { name: "Blaze" }));
    expect(screen.getByText("Detail: Blaze")).toBeInTheDocument();

    mockUsePokemonSkills.mockReturnValue({
      ...firstResponse,
      data: {
        count: 2,
        items: [
          { id: 3, displayName: "Torrent", description: "Water boost" },
          { id: 4, displayName: "Shield Dust", description: "Blocks effects" },
        ],
      },
    });

    rerender(<PokemonSkills />);

    expect(screen.getByText("Detail: Torrent")).toBeInTheDocument();
    expect(screen.getByText("Selected: 3")).toBeInTheDocument();
  });

  it("passes correct pagination params to the hook", () => {
    render(<PokemonSkills />);

    expect(mockUsePokemonSkills).toHaveBeenCalledWith(20, 0);
  });

  it("goes to the next page when next button is clicked", () => {
    mockUsePokemonSkills.mockImplementation((_limit: number, offset: number) => ({
      data: {
        count: 40,
        items:
          offset === 0
            ? [{ id: 1, displayName: "Overgrow", description: "Grass boost" }]
            : [{ id: 21, displayName: "Torrent", description: "Water boost" }],
      },
      isLoading: false,
      isError: false,
      error: null,
      isFetching: false,
    }));

    render(<PokemonSkills />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(mockUsePokemonSkills).toHaveBeenLastCalledWith(20, 20);
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("disables pagination buttons while fetching", () => {
    mockUsePokemonSkills.mockReturnValue({
      data: {
        count: 40,
        items: [{ id: 1, displayName: "Overgrow", description: "Grass boost" }],
      },
      isLoading: false,
      isError: false,
      error: null,
      isFetching: true,
    });

    render(<PokemonSkills />);

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});