import { memo, type FC } from 'react';
import { userInitials } from '../../helpers/user.helper';
import { cn } from '../../utils/class-names.util';
import styles from './avatar.module.css';

type AvatarProps = Readonly<{
    name: string;
    size?: 'small' | 'medium' | 'large';
}>;

/** Round badge with the user's initials. */
export const Avatar: FC<AvatarProps> = memo(
    ({ name, size = 'medium' }) => (
        <span className={cn(styles.avatar, styles[size])} aria-hidden="true">
            {userInitials(name)}
        </span>
    ),
);
