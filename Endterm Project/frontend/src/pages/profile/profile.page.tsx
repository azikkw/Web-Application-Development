import { type FC } from 'react';
import { Avatar } from '../../components/avatar';
import { useAuth } from '../../contexts/auth.context';
import { skillLabel } from '../../helpers/label.helper';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { formatDate } from '../../utils/date.util';
import { DeleteAccount } from '../../widgets/delete-account';
import { PasswordForm } from '../../widgets/password-form';
import { ProfileForm } from '../../widgets/profile-form';
import styles from './profile.module.css';

/** The user manages their own account: profile, password, deletion. Behind RequireAuth. */
export const ProfilePage: FC = () => {
    const { user } = useAuth();
    useDocumentTitle('Your profile');

    if (!user) {
        return null;
    }

    return (
        <section className={styles.page}>
            <div className={styles.header}>
                <Avatar name={user.full_name} size="large" />
                <div>
                    <h1>{user.full_name}</h1>
                    <p className="muted">
                        {skillLabel(user.skill_level)} · member since{' '}
                        {formatDate(user.created_at)}
                    </p>
                </div>
            </div>

            <div className="panel">
                <h2 className={styles.sectionTitle}>Profile</h2>
                <ProfileForm key={user.id} user={user} />
            </div>

            <div className="panel">
                <h2 className={styles.sectionTitle}>Password</h2>
                <PasswordForm />
            </div>

            <div className={`panel ${styles.danger}`}>
                <DeleteAccount />
            </div>
        </section>
    );
};
