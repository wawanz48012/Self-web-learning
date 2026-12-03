const API_BASE = import.meta.env.VITE_API_URL || "";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
};

const adminLogin = (username, password) =>
  request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

const adminLogout = () => request("/api/admin/logout", { method: "POST" });

const adminMe = () => request("/api/admin/me");

const listPages = (web) => request(`/api/pages/${web}`);

const getPage = (web, slug) => request(`/api/pages/${web}/${slug}`);

const createPage = (web, slug, title, config) =>
  request(`/api/admin/pages/${web}`, {
    method: "POST",
    body: JSON.stringify({ slug, title, config }),
  });

const savePage = (web, slug, title, config) =>
  request(`/api/admin/pages/${web}/${slug}`, {
    method: "PUT",
    body: JSON.stringify({ title, config }),
  });

const deletePage = (web, slug) =>
  request(`/api/admin/pages/${web}/${slug}`, { method: "DELETE" });

const getTheme = (web) => request(`/api/themes/${web}`);

const applyTheme = (web, accent, base) =>
  request(`/api/admin/themes/${web}`, {
    method: "PUT",
    body: JSON.stringify({ accent, base }),
  });

export {
  adminLogin,
  adminLogout,
  adminMe,
  listPages,
  getPage,
  createPage,
  savePage,
  deletePage,
  getTheme,
  applyTheme,
};
