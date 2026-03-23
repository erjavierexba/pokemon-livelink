import type { HTMLAttributes } from "react";
import "./Typography.css";

type AppTextProps = HTMLAttributes<HTMLParagraphElement> & {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

function AppText({
  className = "",
  bold,
  italic,
  underline,
  ...props
}: AppTextProps) {
  const classes = [
    "app-text",
    bold && "app-text--bold",
    italic && "app-text--italic",
    underline && "app-text--underline",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <p className={classes} {...props} />;
}

export default AppText;