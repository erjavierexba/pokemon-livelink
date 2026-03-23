import type { HTMLAttributes } from "react";
import "./Typography.css";

type HeaderLevel = 1 | 2 | 3 | 4 | 5 | 6;

type AppHeaderProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: HeaderLevel;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

const headerTags = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} as const;

function AppHeader({
  level = 1,
  className = "",
  bold,
  italic,
  underline,
  ...props
}: AppHeaderProps) {
  const Tag = headerTags[level];

  const classes = [
    "app-header",
    `h${level}`,
    bold && "app-header--bold",
    italic && "app-header--italic",
    underline && "app-header--underline",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <Tag className={classes} {...props} />;
}

export default AppHeader;