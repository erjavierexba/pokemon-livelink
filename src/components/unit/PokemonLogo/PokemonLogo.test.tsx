import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PokemonLogo from "./PokemonLogo";

describe("PokemonLogo", () => {
  it("renders the base and front images", () => {
    render(<PokemonLogo />);

    expect(screen.getByAltText("Base")).toBeInTheDocument();
    expect(screen.getByAltText("Top")).toBeInTheDocument();
  });

  it("does not render the title by default", () => {
    render(<PokemonLogo />);

    expect(screen.queryByAltText("Title")).not.toBeInTheDocument();
  });

  it("renders the title when title is true", () => {
    render(<PokemonLogo title />);

    expect(screen.getByAltText("Title")).toBeInTheDocument();
  });

  it("uses the default title position when not provided", () => {
    render(<PokemonLogo title />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper.className).toContain("right");
  });

  it("applies the requested title position", () => {
    render(<PokemonLogo title titlePosition="top" />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper.className).toContain("top");
  });

  it("uses large as the default size", () => {
    render(<PokemonLogo />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--size": "300px",
    });
  });

  it("applies the small size preset", () => {
    render(<PokemonLogo size="small" />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--size": "150px",
    });
  });

  it("applies the medium size preset", () => {
    render(<PokemonLogo size="medium" />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--size": "220px",
    });
  });

  it("applies the x-large size preset", () => {
    render(<PokemonLogo size="x-large" />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--size": "400px",
    });
  });

  it("uses the default velocity when not provided", () => {
    render(<PokemonLogo />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--velocity": "30s",
    });
  });

  it("applies the provided velocity", () => {
    render(<PokemonLogo velocity={12} />);

    const wrapper = screen.getByTestId("pokemon-wrapper");
    expect(wrapper).toHaveStyle({
      "--velocity": "12s",
    });
  });
});