import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Props = ComponentProps<"button"> & { variant?: "solid" | "ghost" };

export function Button({ variant = "solid", type = "button", ...rest }: Props) {
  return <button className={styles.button} data-variant={variant} type={type} {...rest} />;
}
