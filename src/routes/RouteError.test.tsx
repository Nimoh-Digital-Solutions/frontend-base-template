import { createMemoryRouter, RouterProvider } from 'react-router-dom';

import { captureException } from '@configs/sentry';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { RouteError } from './RouteError';

vi.mock('@configs/sentry', () => ({ captureException: vi.fn() }));

it('reports an error in a page and offers to try again', async () => {
  vi.mocked(console.error).mockImplementation(() => undefined);
  const error = new Error('broken page');
  const Broken = (): never => {
    throw error;
  };
  const router = createMemoryRouter([
    { path: '/', element: <Broken />, errorElement: <RouteError /> },
  ]);
  render(<RouterProvider router={router} />);

  expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  expect(captureException).toHaveBeenCalledWith(error);
});
