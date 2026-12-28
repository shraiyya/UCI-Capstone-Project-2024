import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Login from './components/Login/Login';
import { LoginContext } from './components/ContextProvider/Context';
vi.mock('@react-oauth/google', () => ({ GoogleLogin: ({ onSuccess }) => <button onClick={() => onSuccess({ credential: 'signed-test-token' })}>Google test sign in</button> }));
vi.mock('./indexedDB', () => ({ saveToken: vi.fn().mockResolvedValue(), getToken: vi.fn(), deleteToken: vi.fn() }));
test('sends Google credential to backend rather than trusting decoded profile', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ json: async () => ({ status: 401 }) });
  vi.stubGlobal('fetch', fetchMock);
  render(<MemoryRouter><LoginContext.Provider value={{ logindata: null, setLoginData: vi.fn() }}><Login /></LoginContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByText('Google test sign in'));
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  expect(fetchMock.mock.calls[0][0]).toBe('/googleLogin');
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ credential: 'signed-test-token' });
  vi.unstubAllGlobals();
});
