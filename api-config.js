// Public API base URL only. Local development uses the same-origin Node server.
const explicitlyConfiguredApiBaseUrl = String(window.AGRI_SMART_API_BASE_URL || '').trim();
const productionApiBaseUrl = 'https://agrismart-6yxs.onrender.com';
window.AGRI_SMART_API_BASE_URL = explicitlyConfiguredApiBaseUrl || productionApiBaseUrl;

window.AgriSmartApi = Object.freeze({
  endpoint(path) {
    if (typeof path !== 'string' || !/^\/api\/[a-z0-9/-]+$/i.test(path)) {
      throw new TypeError('Invalid Agri Smart API path.');
    }

    const hostname = window.location.hostname;
    const localPage = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
    if (localPage && !explicitlyConfiguredApiBaseUrl) return path;

    const base = String(window.AGRI_SMART_API_BASE_URL || '').trim().replace(/\/+$/, '');
    if (!base) {
      const error = new Error('Set the deployed backend URL in api-config.js to connect the chatbot.');
      error.code = 'backend_url_missing';
      throw error;
    }

    let parsed;
    try { parsed = new URL(base); }
    catch {
      const error = new Error('The configured backend URL is invalid.');
      error.code = 'backend_url_invalid';
      throw error;
    }
    const local = ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname);
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && local)) {
      const error = new Error('The production backend URL must use HTTPS.');
      error.code = 'backend_url_invalid';
      throw error;
    }
    return `${parsed.origin}${path}`;
  }
});
