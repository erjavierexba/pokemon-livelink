import type { HTMLAttributes } from "react";
import AppHeader from "./AppHeader";
import "./AppTittle.css";

type AppTitleProps = HTMLAttributes<HTMLHeadingElement>;

function AppTitle({ className = "", ...props }: AppTitleProps) {
  const classes = ["app-title", className].filter(Boolean).join(" ");

  return <AppHeader level={1} className={classes} {...props} />;
}

export default AppTitle;