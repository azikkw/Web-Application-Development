import { Link } from "react-router-dom";

import { leaguesApi } from "../../api/leagues.api";
import { playersApi } from "../../api/players.api";
import { teamsApi } from "../../api/teams.api";
import { ErrorAlert } from "../../components/error-alert";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useFetch } from "../../hooks/use-fetch.hook";
import styles from "./home.module.css";

export function HomePage() {
  const { user, isAdmin } = useAuth();

  const stats = useFetch(
    () =>
      Promise.all([leaguesApi.list({ size: 1 }), teamsApi.list({ size: 1 }), playersApi.list({ size: 1 })]).then(
        ([leagues, teams, players]) => ({ leagues: leagues.total, teams: teams.total, players: players.total }),
      ),
    [],
  );

  const cards = [
    { to: ROUTES.leagues, label: "Leagues", value: stats.data?.leagues },
    { to: ROUTES.teams, label: "Teams", value: stats.data?.teams },
    { to: ROUTES.players, label: "Players", value: stats.data?.players },
  ];

  const intro = user
    ? isAdmin
      ? "You are an admin: you can create, edit and delete leagues, teams and players."
      : "Follow teams with ☆ and find them under My teams."
    : "Sign up to follow your favorite teams.";

  return (
    <section>
      <div className={styles.hero}>
        <h1>{user ? `Hi, ${user.full_name}!` : "Everything about your football, in one place."}</h1>
        <p>Browse leagues, teams and squads. {intro}</p>
        {!user && (
          <div className={styles.heroActions}>
            <Link to={ROUTES.register} className="btn btn-primary">
              Create account
            </Link>
            <Link to={ROUTES.teams} className="btn btn-light">
              Browse teams
            </Link>
          </div>
        )}
      </div>

      <ErrorAlert error={stats.error} onRetry={stats.reload} />

      <div className={styles.stats}>
        {cards.map((card) => (
          <Link key={card.to} to={card.to} className={styles.stat}>
            <span className={styles.statValue}>{card.value ?? "–"}</span>
            <span className={styles.statLabel}>{card.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
