import { useEffect } from 'react';

const APP_NAME = 'PickUp';

/** Browser tab title for the current page: "Games · PickUp". */
export const useDocumentTitle = (title: string | null): void => {
    useEffect((): void => {
        document.title = title
            ? `${title} · ${APP_NAME}`
            : `${APP_NAME}`;
    }, [title]);
};
