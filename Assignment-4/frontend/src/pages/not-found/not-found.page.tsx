import { Link } from "react-router-dom";

import { EmptyState } from "../../components/empty-state";
import { ROUTES } from "../../constants/routes.constants";

export function NotFoundPage() {
  return (
    <EmptyState>
      <h1>Page not found</h1>
      <p>
        <Link to={ROUTES.home}>Go to the home page</Link>
      </p>
    </EmptyState>
  );
}
