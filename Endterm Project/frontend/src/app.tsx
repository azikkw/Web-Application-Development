import { type FC } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ROUTES } from './constants/routes.constants';
import { GuestOnly } from './guards/guest-only';
import { RequireAuth } from './guards/require-auth';
import { GameCreatePage } from './pages/game-create';
import { GameDetailPage } from './pages/game-detail';
import { GameEditPage } from './pages/game-edit';
import { GamesPage } from './pages/games';
import { HomePage } from './pages/home';
import { LoginPage } from './pages/login';
import { MyGamesPage } from './pages/my-games';
import { NotFoundPage } from './pages/not-found';
import { ProfilePage } from './pages/profile';
import { RegisterPage } from './pages/register';
import { VenueDetailPage } from './pages/venue-detail';
import { VenuesPage } from './pages/venues';
import { AppLayout } from './widgets/app-layout';

export const App: FC = () => (
    <Routes>
        <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="games" element={<GamesPage />} />
            <Route path="games/:gameId" element={<GameDetailPage />} />
            <Route path="venues" element={<VenuesPage />} />
            <Route path="venues/:venueId" element={<VenueDetailPage />} />
            <Route
                path="games/new"
                element={
                    <RequireAuth>
                        <GameCreatePage />
                    </RequireAuth>
                }
            />
            <Route
                path="games/:gameId/edit"
                element={
                    <RequireAuth>
                        <GameEditPage />
                    </RequireAuth>
                }
            />
            <Route
                path="my-games"
                element={
                    <RequireAuth>
                        <MyGamesPage />
                    </RequireAuth>
                }
            />
            <Route
                path="profile"
                element={
                    <RequireAuth>
                        <ProfilePage />
                    </RequireAuth>
                }
            />
            <Route
                path="login"
                element={
                    <GuestOnly fallback={ROUTES.HOME}>
                        <LoginPage />
                    </GuestOnly>
                }
            />
            <Route
                path="register"
                element={
                    <GuestOnly fallback={ROUTES.GAMES}>
                        <RegisterPage />
                    </GuestOnly>
                }
            />
            <Route path="*" element={<NotFoundPage />} />
        </Route>
    </Routes>
);
