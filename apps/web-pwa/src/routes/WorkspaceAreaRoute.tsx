import { Badge } from '../components/ui/Badge.js';
import { Card } from '../components/ui/Card.js';

type WorkspacePlaceholderProps = Readonly<{
  title: string;
  scope: string;
  description: string;
}>;

export function WorkspaceAreaRoute({ title, scope, description }: WorkspacePlaceholderProps) {
  return (
    <>
      <h1 className="ev-page-title">{title}</h1>
      <p className="ev-page-subtitle">{description}</p>
      <Card>
        <Badge tone="info">Not Yet Implemented</Badge>
        <p className="ev-card-body">
          Route boundary verified. Feature modules, authentication, and backend API integrations for
          this workspace are deferred to later milestones.
        </p>
        <span className="ev-meta-code">route-scope: {scope}</span>
      </Card>
    </>
  );
}
