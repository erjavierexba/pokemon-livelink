import type { CSSProperties } from "react";
import "./PokemonLogo.css";

type PokemonLogoProps = {
  velocity?: number;
  size?: "x-small" | "small" | "medium" | "large" | "x-large";
  title?: boolean;
  titlePosition?: "right" | "left" | "top" | "bottom";
};
/**
 * Renders the LiveLink Pokémon logo composed of:
 * - a base background image
 * - a rotating foreground Poké Ball
 * - an optional title image placed around the logo
 *
 * The component uses CSS custom properties to control:
 * - overall size
 * - spin duration
 *
 * @param props - Component configuration
 * @param props.velocity - Rotation duration in seconds for the foreground image. Lower values spin faster.
 * @param props.size - Preset size of the logo. Defaults to `"large"`.
 * @param props.title - Whether the title image should be displayed. Defaults to `false`.
 * @param props.titlePosition - Position of the title relative to the logo. Defaults to `"right"`.
 *
 * @returns A composed logo with optional title.
 */
function PokemonLogo({
  velocity = 30,
  size = "large",
  title = false,
  titlePosition = "right",
}: PokemonLogoProps) {
  const sizes = {
    "x-small": 75,
    "small": 150,
    "medium": 220,
    "large": 300,
    "x-large": 400,
  } as const;

  const baseSize = sizes[size];

  return (
    <div
      data-testid="pokemon-wrapper"
      className={`pokemon-wrapper ${titlePosition}`}
      style={
        {
          "--size": `${baseSize}px`,
          "--velocity": `${velocity}s`,
        } as CSSProperties
      }
    >
      <div className="pokemon-logo">
        <img src="/images/Logo/livelink.png" alt="Base" className="pokemon-base" />
        <img src="/images/Logo/pokeball.png" alt="Top" className="pokemon-front" />
      </div>

      {title && (
        <img src={`/images/Logo/tittle${size === "x-small" ? "" : "-xl"}.png`} alt="Title" className="pokemon-title" />
      )}
    </div>
  );
}

export default PokemonLogo;
