import { memo, type FC, type ReactNode } from 'react';
import styles from './auth-card.module.css';

type AuthCardProps = Readonly<{
    title: string;
    description: string;
    children: ReactNode;
    footer?: ReactNode;
}>;

/** Centered card used by the login and sign-up pages. */
export const AuthCard: FC<AuthCardProps> = memo(
    ({ title, description, children, footer }) => (
        <section className={styles.card}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.description}>{description}</p>
            {children}
            {footer && <p className={styles.footer}>{footer}</p>}
        </section>
    ),
);
