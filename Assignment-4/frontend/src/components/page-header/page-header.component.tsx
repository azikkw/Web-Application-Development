import type { ReactNode } from "react";

import styles from "./page-header.module.css";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** h1 for the page title, h2 for a section inside a page. */
  level?: 1 | 2;
}

export function PageHeader({ title, description, actions, level = 1 }: PageHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={styles.header}>
      <div>
        <Heading>{title}</Heading>
        {description && <p className="muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
