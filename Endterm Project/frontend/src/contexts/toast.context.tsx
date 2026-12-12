import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type FC,
    type ReactNode,
} from 'react';
import { ToastList, type ToastItem } from '../components/toast-list';

type ToastContextValue = Readonly<{
    success: (message: string) => void;
    error: (message: string) => void;
}>;

type ToastProviderProps = Readonly<{ children: ReactNode }>;

const MAX_VISIBLE_TOASTS = 4;
const TOAST_DURATION_MS: Readonly<Record<ToastItem['kind'], number>> = {
    success: 3500,
    error: 6000,
};

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: FC<ToastProviderProps> = ({
    children,
}) => {
    const [toasts, setToasts] = useState<ReadonlyArray<ToastItem>>([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id: number): void => {
        setToasts(
            (list): ReadonlyArray<ToastItem> => list.filter((t) => t.id !== id),
        );
    }, []);

    const show = useCallback(
        (kind: ToastItem['kind'], message: string): void => {
            const id = nextId.current++;
            setToasts(
                (list): ReadonlyArray<ToastItem> => [
                    ...list.slice(-(MAX_VISIBLE_TOASTS - 1)),
                    { id, kind, message },
                ],
            );
            window.setTimeout((): void => dismiss(id), TOAST_DURATION_MS[kind]);
        },
        [dismiss],
    );

    const success = useCallback(
        (message: string): void => show('success', message),
        [show],
    );
    const error = useCallback(
        (message: string): void => show('error', message),
        [show],
    );

    const value = useMemo<ToastContextValue>(
        (): ToastContextValue => ({ success, error }),
        [success, error],
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <ToastList toasts={toasts} onDismiss={dismiss} />
        </ToastContext.Provider>
    );
};

export const useToast = (): ToastContextValue => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used inside <ToastProvider>');
    }
    return context;
};
