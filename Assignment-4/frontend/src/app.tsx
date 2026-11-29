import { Route, Routes } from "react-router-dom";

import { RequireAuth } from "./guards/require-auth";
import { FavoritesPage } from "./pages/favorites";
import { HomePage } from "./pages/home";
import { LeaguesPage } from "./pages/leagues";
import { LoginPage } from "./pages/login";
import { NotFoundPage } from "./pages/not-found";
import { PlayersPage } from "./pages/players";
import { RegisterPage } from "./pages/register";
import { TeamDetailPage } from "./pages/team-detail";
import { TeamsPage } from "./pages/teams";
import { AppLayout } from "./widgets/app-layout";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="leagues" element={<LeaguesPage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="teams/:teamId" element={<TeamDetailPage />} />
        <Route path="players" element={<PlayersPage />} />
        <Route
          path="favorites"
          element={
            <RequireAuth>
              <FavoritesPage />
            </RequireAuth>
          }
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
