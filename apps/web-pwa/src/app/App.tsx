import { RouterProvider } from 'react-router-dom';
import { createAppRouter } from './router.js';

const router = createAppRouter();

export function App() {
  return <RouterProvider router={router} />;
}
