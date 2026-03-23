import type { HTMLAttributes } from "react";
import "./AppCard.css";

type AppCardVariant = "primary" | "secondary";

type AppCardProps = HTMLAttributes<HTMLDivElement> & {
  variant: AppCardVariant;
};

function AppCard({
  variant,
  className = "",
  ...props
}: AppCardProps) {
  const classes = [
    "app-card",
    `app-card--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes} {...props} />;
}

export default AppCard;