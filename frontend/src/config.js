// API base URL configuration
// If VITE_API_URL is set in environment (e.g. on Netlify pointing to Render backend), use it.
// Otherwise default to empty string for relative pathing (local dev proxy or single-server deployment).
export const API_BASE_URL = import.meta.env.VITE_API_URL || '';
