import type { ReactNode } from "react";

import styles from "./auth-card.module.css";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Centered card used by the login and registration pages. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <section className={styles.card}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      {children}
      {footer && <p className={styles.footer}>{footer}</p>}
    </section>
  );
}
