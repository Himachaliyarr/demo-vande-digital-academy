import { ApiError, apiRequest } from './apiClient.js';

export function createLead(payload) {
  return apiRequest('/api/leads', {
    method: 'POST',
    body: payload,
  });
}

export async function listLeads() {
  const leads = await apiRequest('/api/leads', {
    credentials: 'include',
  });
  if (!Array.isArray(leads)) throw new ApiError('The API returned an invalid enquiries list.', 200);
  return leads;
}

export function updateLead(id, status, csrfToken) {
  return apiRequest(`/api/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    csrfToken,
    body: { status },
  });
}
