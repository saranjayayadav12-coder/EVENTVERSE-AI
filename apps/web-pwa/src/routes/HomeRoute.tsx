import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge.js';
import { Card } from '../components/ui/Card.js';

export function HomeRoute() {
  return (
    <>
      <h1 className="ev-page-title">EVENTVERSE AI Platform Foundation</h1>
      <p className="ev-page-subtitle">
        Modular frontend architecture ready for organiser operations, participant experiences, and
        platform administration. Feature modules and authentication are scheduled for subsequent
        milestones.
      </p>
      <div className="ev-grid ev-grid-3">
        <Card>
          <Badge tone="info">Foundation Ready</Badge>
          <h2 className="ev-card-title">Organiser Workspace</h2>
          <p className="ev-card-body">
            Future command centre for planning, scheduling, workforce dispatch, and digital twin
            operations.
          </p>
          <Link to="/organiser">Open workspace route</Link>
        </Card>
        <Card>
          <Badge tone="info">Foundation Ready</Badge>
          <h2 className="ev-card-title">Participant Experience</h2>
          <p className="ev-card-body">
            Future mobile-first PWA companion for personalised schedules, wayfinding, and live event
            updates.
          </p>
          <Link to="/participant">Open participant route</Link>
        </Card>
        <Card>
          <Badge tone="warning">Pending Auth</Badge>
          <h2 className="ev-card-title">Platform Administration</h2>
          <p className="ev-card-body">
            Future multi-tenant governance console for tenant configuration, policies, and audit
            visibility.
          </p>
          <Link to="/admin">Open admin route</Link>
        </Card>
      </div>
    </>
  );
}
