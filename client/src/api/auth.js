import { ApiError, apiRequest } from './apiClient.js';

export function readCsrfToken() {
  const prefix = 'vande_csrf=';
  const cookie = document.cookie.split('; ').find((value) => value.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : '';
}

export async function login(credentials) {
  const response = await apiRequest('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    body: credentials,
  });
  if (typeof response?.csrfToken !== 'string' || !response.csrfToken) {
    throw new ApiError('The API did not return a valid sign-in token.', 200);
  }
  return response;
}

export function logout(csrfToken) {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
    csrfToken,
  });
}
