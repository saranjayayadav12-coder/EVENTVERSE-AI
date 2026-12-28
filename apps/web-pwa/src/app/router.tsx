import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell.js';
import { HomeRoute } from '../routes/HomeRoute.js';
import { NotFoundRoute } from '../routes/NotFoundRoute.js';
import { WorkspaceAreaRoute } from '../routes/WorkspaceAreaRoute.js';

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomeRoute /> },
      {
        path: 'organiser',
        element: (
          <WorkspaceAreaRoute
            title="Organiser Workspace"
            scope="/organiser"
            description="Reserved for event planning, deterministic scheduling, workforce operations, and live crowd command."
          />
        ),
      },
      {
        path: 'participant',
        element: (
          <WorkspaceAreaRoute
            title="Participant Experience"
            scope="/participant"
            description="Reserved for personalised agendas, accessible wayfinding, live alerts, and event engagement."
          />
        ),
      },
      {
        path: 'admin',
        element: (
          <WorkspaceAreaRoute
            title="Platform Administration"
            scope="/admin"
            description="Reserved for multi-tenant provisioning, RBAC/ABAC governance, and compliance oversight."
          />
        ),
      },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(appRoutes);
}
