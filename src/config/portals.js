export function getAdminPortalUrl() {
  if (import.meta.env.VITE_ADMIN_URL) return import.meta.env.VITE_ADMIN_URL;
  if (typeof window !== 'undefined') {
    if (window.location.port === '5173') {
      return `${window.location.protocol}//${window.location.hostname}:5174/`;
    }
    if (window.location.port === '5174') {
      return `${window.location.origin}/`;
    }
    return `${window.location.origin}/admin/`;
  }
  return 'http://localhost:5174/';
}

export function getStudentPortalUrl() {
  if (import.meta.env.VITE_STUDENT_URL) return import.meta.env.VITE_STUDENT_URL;
  if (typeof window !== 'undefined') {
    if (window.location.port === '5174') {
      return `${window.location.protocol}//${window.location.hostname}:5173/`;
    }
    return `${window.location.origin}/`;
  }
  return 'http://localhost:5173/';
}
