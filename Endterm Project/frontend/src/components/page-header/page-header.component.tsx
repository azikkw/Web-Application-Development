import { memo, type FC, type ReactNode } from 'react';
import styles from './page-header.module.css';

type PageHeaderProps = Readonly<{
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    /** h1 for the page title, h2 for a section inside a page. */
    level?: 1 | 2;
}>;

export const PageHeader: FC<PageHeaderProps> = memo(
    ({
        title,
        description,
        actions,
        level = 1,
    }) => {
        const Heading = level === 1 ? 'h1' : 'h2';
        return (
            <div className={styles.header}>
                <div>
                    <Heading>{title}</Heading>
                    {description && (
                        <p className={styles.description}>{description}</p>
                    )}
                </div>
                {actions && <div className={styles.actions}>{actions}</div>}
            </div>
        );
    },
);
