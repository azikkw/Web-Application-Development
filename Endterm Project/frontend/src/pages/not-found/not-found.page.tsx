import { type FC } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/empty-state';
import { ROUTES } from '../../constants/routes.constants';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';

export const NotFoundPage: FC = () => {
    useDocumentTitle('Page not found');

    return (
        <EmptyState
            icon="🧭"
            title="Page not found"
            action={
                <Link to={ROUTES.GAMES} className="btn btn-primary">
                    Find a game
                </Link>
            }
        >
            The page you are looking for does not exist or was moved.
        </EmptyState>
    );
};
