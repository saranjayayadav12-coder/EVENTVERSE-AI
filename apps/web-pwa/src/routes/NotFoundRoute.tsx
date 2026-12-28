import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.js';
import { Card } from '../components/ui/Card.js';

export function NotFoundRoute() {
  return (
    <Card>
      <Badge tone="danger">404</Badge>
      <h1 className="ev-page-title">Page not found</h1>
      <p className="ev-card-body">The requested route does not exist in this application.</p>
      <Link to="/">Return to overview</Link>
    </Card>
  );
}
