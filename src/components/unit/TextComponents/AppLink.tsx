import type { AnchorHTMLAttributes, ReactNode } from "react";
import { NavLink } from "react-router-dom";
import AppText from "./AppText";
import "./AppLink.css";

type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  children: ReactNode;
};

function AppLink({ to, children, className = "", ...props }: AppLinkProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        ["app-link", className, isActive && "app-link--active"]
          .filter(Boolean)
          .join(" ")
      }
      {...props}
    >
      {typeof children === "string" ? <AppText>{children}</AppText> : children}
    </NavLink>
  );
}

export default AppLink;