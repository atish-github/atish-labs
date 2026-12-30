import type { ComponentProps } from "react";
import { Link } from "react-router";
import styles from "./Button.module.css";

type Props = ComponentProps<"button"> & { variant?: "solid" | "ghost" | "danger" };

export function Button({ variant = "solid", type = "button", ...rest }: Props) {
  return <button className={styles.button} data-variant={variant} type={type} {...rest} />;
}

type LinkProps = ComponentProps<typeof Link> & { variant?: "solid" | "ghost" | "danger" };

/** Looks like a button, but navigates. */
export function ButtonLink({ variant = "solid", ...rest }: LinkProps) {
  return <Link className={styles.button} data-variant={variant} {...rest} />;
}
