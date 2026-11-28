export const FEATURE_REGISTRY = [
  { value: "search", label: "Search", components: ["searchbar", "input"], webs: ["nananovel", "bakulpeti"], requiresLogin: false },
  { value: "pagination", label: "Pagination", components: ["button", "novelgrid", "productlist"], webs: ["nananovel", "bakulpeti"], requiresLogin: false },
  { value: "submit-comment", label: "Submit Komentar", components: ["commentsection", "button"], webs: ["nananovel"], requiresLogin: true },
  { value: "bookmark", label: "Bookmark", components: ["button", "novelpreview"], webs: ["nananovel"], requiresLogin: true },
  { value: "reading-history", label: "Reading History", components: ["text"], webs: ["nananovel"], requiresLogin: true },
  { value: "chapter-prev", label: "Chapter Sebelumnya", components: ["button"], webs: ["nananovel"], requiresLogin: false },
  { value: "chapter-next", label: "Chapter Berikutnya", components: ["button"], webs: ["nananovel"], requiresLogin: false },
  { value: "unlock-contact", label: "Unlock Kontak", components: ["button", "productbar"], webs: ["bakulpeti"], requiresLogin: true },
  { value: "navigate", label: "Navigasi Page", components: ["button", "badge", "novelpreview", "productbar", "header"], webs: ["nananovel", "bakulpeti", "profiladmin"], requiresLogin: false },
  { value: "login", label: "Login / Daftar", components: ["formfield", "button"], webs: ["nananovel", "bakulpeti"], requiresLogin: false },
  { value: "logout", label: "Logout", components: ["button"], webs: ["nananovel", "bakulpeti"], requiresLogin: true },
  { value: "image-upload", label: "Image Upload", components: ["photoplace"], webs: ["nananovel", "bakulpeti", "profiladmin"], requiresLogin: false },
  { value: "filter-category", label: "Filter Kategori", components: ["badge", "button"], webs: ["nananovel", "bakulpeti"], requiresLogin: false },
];

export const getFeatureEntry = (features, value) => {
  return (features || []).find((entry) => entry.value === value) || null;
};

export const functionsForComponent = (features, componentValue, web) => {
  return (features || []).filter((entry) => {
    const componentOk = !entry.components || entry.components.includes(componentValue);
    const webOk = !web || !entry.webs || entry.webs.includes(web);
    return componentOk && webOk;
  });
};
