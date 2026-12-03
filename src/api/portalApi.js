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

const buildQuery = (params) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  }
  const text = search.toString();
  return text ? `?${text}` : "";
};

const listNovels = ({ q, page, limit } = {}) =>
  request(`/api/novels${buildQuery({ q, page, limit })}`);

const getNovel = (slug) => request(`/api/novels/${slug}`);

const listChapters = (slug) => request(`/api/novels/${slug}/chapters`);

const getChapter = (slug, number) => request(`/api/novels/${slug}/chapters/${number}`);

const listProducts = ({ q, page, limit } = {}) =>
  request(`/api/products${buildQuery({ q, page, limit })}`);

const getProduct = (slug) => request(`/api/products/${slug}`);

const getProductContacts = (slug) => request(`/api/products/${slug}/contacts`);

const listComments = (slug) => request(`/api/novels/${slug}/comments`);

const postComment = (slug, body, chapterId) =>
  request(`/api/novels/${slug}/comments`, {
    method: "POST",
    body: JSON.stringify({ body, chapterId }),
  });

const webRegister = (web, username, password) =>
  request(`/api/${web}/register`, {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

const webLogin = (web, username, password) =>
  request(`/api/${web}/login`, {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

const webLogout = (web) => request(`/api/${web}/logout`, { method: "POST" });

const webMe = (web) => request(`/api/${web}/me`);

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
  listNovels,
  getNovel,
  listChapters,
  getChapter,
  listProducts,
  getProduct,
  getProductContacts,
  listComments,
  postComment,
  webRegister,
  webLogin,
  webLogout,
  webMe,
};
