import { useState } from "react";
import { Link, NavLink } from "react-router";
import { ThemeButton } from "./ThemeButton";
import styles from "./SiteHeader.module.css";

const links = [
  { to: "/", label: "Home" },
  { to: "/blog", label: "Blog" },
  { to: "/labs", label: "Labs" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header
      className={styles.bar}
      data-open={open || undefined}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <Link to="/" className={styles.brand} onClick={close}>
        Atish Labs
      </Link>
      <ThemeButton />
      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen(!open)}
      >
        Menu
      </button>
      <nav id="site-nav" aria-label="Main" className={styles.nav}>
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to} end={to === "/"} onClick={close}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
