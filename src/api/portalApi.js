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

const adminChangePassword = (currentPassword, newPassword) =>
  request("/api/admin/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

const adminListUsers = (web) => request(`/api/admin/users/${web}`);

const adminSetUserStatus = (web, userId, status) =>
  request(`/api/admin/users/${web}/${userId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });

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

const setPageMode = (web, slug, mode, replacementSlug = "") =>
  request(`/api/admin/pages/${web}/${slug}/mode`, {
    method: "PUT",
    body: JSON.stringify({ mode, replacementSlug }),
  });

const resolveApiUrl = (url) =>
  url && String(url).startsWith("/") ? `${API_BASE}${url}` : url || "";

const mapPortalBox = (box) => ({
  ...box,
  logoUrl: resolveApiUrl(box.logoUrl),
  logoSvg: resolveApiUrl(box.logoUrl),
  logoAlt: `Logo ${box.titleFirst || ""}${box.titleSecond || ""}`.trim(),
});

const getPortalConfig = async () => {
  const data = await request("/api/portal-config");
  return { boxes: (data.boxes || []).map(mapPortalBox) };
};

const adminSavePortalConfig = async (boxes) => {
  const data = await request("/api/admin/portal-config", {
    method: "PUT",
    body: JSON.stringify({
      boxes: (boxes || []).map((box) => ({
        key: box.key,
        titleFirst: box.titleFirst,
        titleSecond: box.titleSecond,
        firstColor: box.firstColor,
        secondColor: box.secondColor,
        logoUrl: String(box.logoUrl || "").replace(API_BASE, ""),
        description: box.description,
      })),
    }),
  });
  return { boxes: (data.boxes || []).map(mapPortalBox) };
};

const adminUploadPortalLogo = async (key, filename, dataBase64) => {
  const data = await request(`/api/admin/portal-logo/${key}`, {
    method: "POST",
    body: JSON.stringify({ filename, dataBase64 }),
  });
  return {
    url: resolveApiUrl(data.url),
    boxes: (data.boxes || []).map(mapPortalBox),
  };
};

const getTheme = (web) => request(`/api/themes/${web}`);

const applyTheme = (web, accent, base, pageSize) =>
  request(`/api/admin/themes/${web}`, {
    method: "PUT",
    body: JSON.stringify({ accent, base, pageSize }),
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

const listNovels = ({ q, page, limit, tag, category, sort } = {}) =>
  request(`/api/novels${buildQuery({ q, page, limit, tag, category, sort })}`);

const listNovelCategories = () => request("/api/novels/categories");

const getNovel = (slug, { countView = true } = {}) =>
  request(`/api/novels/${slug}${countView ? "" : "?countView=0"}`);

const listChapters = (slug) => request(`/api/novels/${slug}/chapters`);

const getChapter = (slug, number) => request(`/api/novels/${slug}/chapters/${number}`);

const listProducts = ({ q, page, limit, category, tag, featured } = {}) =>
  request(`/api/products${buildQuery({ q, page, limit, category, tag, featured })}`);

const listProductCategories = () => request("/api/products/categories");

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

const listBookmarks = () => request("/api/nananovel/bookmarks");

const addBookmark = (novelSlug) =>
  request("/api/nananovel/bookmarks", {
    method: "POST",
    body: JSON.stringify({ novelSlug }),
  });

const removeBookmark = (novelSlug) =>
  request(`/api/nananovel/bookmarks/${novelSlug}`, { method: "DELETE" });

const listHistory = () => request("/api/nananovel/history");

const recordHistory = (novelSlug, chapterNumber) =>
  request("/api/nananovel/history", {
    method: "POST",
    body: JSON.stringify({ novelSlug, chapterNumber }),
  });

const adminCreateNovel = ({ title, synopsis, coverUrl, tags, status, author, releaseYear }) =>
  request("/api/admin/novels", {
    method: "POST",
    body: JSON.stringify({ title, synopsis, coverUrl, tags, status, author, releaseYear }),
  });

const adminUpdateNovel = (slug, { title, synopsis, coverUrl, tags, status, author, releaseYear }) =>
  request(`/api/admin/novels/${slug}`, {
    method: "PUT",
    body: JSON.stringify({ title, synopsis, coverUrl, tags, status, author, releaseYear }),
  });

const adminDeleteNovel = (slug) =>
  request(`/api/admin/novels/${slug}`, { method: "DELETE" });

const adminCreateChapter = (slug, { number, title, content }) =>
  request(`/api/admin/novels/${slug}/chapters`, {
    method: "POST",
    body: JSON.stringify({ number, title, content }),
  });

const adminUpdateChapter = (slug, number, { title, content }) =>
  request(`/api/admin/novels/${slug}/chapters/${number}`, {
    method: "PUT",
    body: JSON.stringify({ title, content }),
  });

const adminDeleteChapter = (slug, number) =>
  request(`/api/admin/novels/${slug}/chapters/${number}`, { method: "DELETE" });

const adminCreateProduct = ({ name, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts }) =>
  request("/api/admin/products", {
    method: "POST",
    body: JSON.stringify({ name, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts }),
  });

const adminUpdateProduct = (slug, { name, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts }) =>
  request(`/api/admin/products/${slug}`, {
    method: "PUT",
    body: JSON.stringify({ name, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts }),
  });

const adminDeleteProduct = (slug) =>
  request(`/api/admin/products/${slug}`, { method: "DELETE" });

const adminGetProductContacts = (slug) =>
  request(`/api/admin/products/${slug}/contacts`);

const getProfilAdmin = () => request("/api/profil-admin");

const adminSaveProfilAdmin = (profile) =>
  request("/api/admin/profil-admin", {
    method: "PUT",
    body: JSON.stringify(profile),
  });

const uploadImage = async (filename, dataBase64) => {
  const data = await request("/api/admin/upload", {
    method: "POST",
    body: JSON.stringify({ filename, dataBase64 }),
  });
  return { ...data, url: data.url ? `${API_BASE}${data.url}` : data.url };
};

export {
  adminLogin,
  adminLogout,
  adminMe,
  adminChangePassword,
  adminListUsers,
  adminSetUserStatus,
  listPages,
  getPage,
  createPage,
  savePage,
  deletePage,
  setPageMode,
  getPortalConfig,
  adminSavePortalConfig,
  adminUploadPortalLogo,
  getTheme,
  applyTheme,
  listNovels,
  listNovelCategories,
  getNovel,
  listChapters,
  getChapter,
  listProducts,
  listProductCategories,
  getProduct,
  getProductContacts,
  listComments,
  postComment,
  webRegister,
  webLogin,
  webLogout,
  webMe,
  listBookmarks,
  addBookmark,
  removeBookmark,
  listHistory,
  recordHistory,
  adminCreateNovel,
  adminUpdateNovel,
  adminDeleteNovel,
  adminCreateChapter,
  adminUpdateChapter,
  adminDeleteChapter,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetProductContacts,
  getProfilAdmin,
  adminSaveProfilAdmin,
  uploadImage,
};
