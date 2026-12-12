import {
    memo,
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { usersApi } from '../../api/users.api';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import { Modal } from '../../components/modal';
import { useAuth } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import styles from './delete-account.module.css';

export const DeleteAccount: FC = memo(() => {
    const { endSession } = useAuth();
    const toast = useToast();
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState('');
    const { submitting, fieldErrors, formError, submit } = useFormSubmit();

    const openDialog = useCallback((): void => setOpen(true), []);
    const closeDialog = useCallback((): void => {
        setOpen(false);
        setPassword('');
    }, []);

    const handleChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>): void =>
            setPassword(event.target.value),
        [],
    );

    const handleSubmit = useCallback(
        (event: FormEvent): void => {
            event.preventDefault();
            const errors: Record<string, string> = password
                ? {}
                : { password: 'Enter your password' };
            void submit(errors, async (): Promise<void> => {
                await usersApi.deleteAccount(password);
                endSession();
                toast.success('Your account has been deleted');
            });
        },
        [password, submit, endSession, toast],
    );

    return (
        <div className={styles.zone}>
            <div>
                <h3>Delete account</h3>
                <p className="muted">
                    Your games, sign-ups and comments will be deleted. Venues
                    you added stay for other players.
                </p>
            </div>
            <button
                type="button"
                className="btn btn-danger"
                onClick={openDialog}
            >
                Delete account
            </button>

            {open && (
                <Modal title="Delete your account?" onClose={closeDialog}>
                    <form className="form" onSubmit={handleSubmit} noValidate>
                        <p className="muted">
                            This cannot be undone. Enter your password to
                            confirm.
                        </p>
                        {formError && <ErrorAlert error={formError} />}
                        <FormField
                            label="Password"
                            error={fieldErrors.password}
                        >
                            <input
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={handleChange}
                                autoFocus
                            />
                        </FormField>
                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={closeDialog}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-danger-solid"
                                disabled={submitting}
                            >
                                {submitting ? 'Deleting…' : 'Delete my account'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
});
