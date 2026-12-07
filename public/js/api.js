/**
 * Lightweight ES6+ API client for portfolio backend endpoints.
 */

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

/**
 * Executes a fetch request and parses JSON responses consistently.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      (payload && payload.message) || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.errors = (payload && payload.errors) || [];
    throw error;
  }

  return payload;
}

/**
 * Fetches aggregated profile, projects, and grouped skills.
 * @returns {Promise<{ profile: Object|null, projects: Array, skills: Object }>}
 */
export async function fetchPortfolio() {
  const result = await requestJson('/api/portfolio', {
    headers: { Accept: 'application/json' },
  });
  return result.data;
}

/**
 * Fetches projects filtered by category ('all' returns every project).
 * @param {string} [category='all']
 * @returns {Promise<Array>}
 */
export async function fetchProjects(category = 'all') {
  const query = new URLSearchParams({ category }).toString();
  const result = await requestJson(`/api/projects?${query}`, {
    headers: { Accept: 'application/json' },
  });
  return result.data;
}

/**
 * Submits a contact form payload to POST /api/contact.
 * @param {{ name: string, email: string, subject: string, message: string }} data
 * @returns {Promise<Object>}
 */
export async function submitContactForm(data) {
  return requestJson('/api/contact', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
}
