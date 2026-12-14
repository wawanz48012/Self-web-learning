import React, { Suspense, lazy, useEffect, useState } from "react";
import { BASE_THEMES } from "./registry/designTokens.js";

const DashboardTemplate = lazy(() => import("./template/dashboard/DashboardTemplate.jsx"));
const ManagementPage = lazy(() => import("./template/dashboard/ManagementPage.jsx"));
const WebBuilder = lazy(() => import("./organism/webbuilder/WebBuilder.jsx"));
import Badge from "./atom/badge/Badge.jsx";
import Button from "./atom/button/Button.jsx";
import Divider from "./atom/divider/Divider.jsx";
import Input from "./atom/input/Input.jsx";
import PhotoPlace from "./atom/photoplace/PhotoPlace.jsx";
import ProgressRing from "./atom/progressring/ProgressRing.jsx";
import Slider from "./atom/slider/Slider.jsx";
import Text from "./atom/text/Text.jsx";
import Toggle from "./atom/toggle/Toggle.jsx";
import FormField from "./molecule/formfield/FormField.jsx";
import NovelPreview from "./molecule/novelpreview/NovelPreview.jsx";
import ProductBar from "./molecule/productbar/ProductBar.jsx";
import SearchBar from "./molecule/searchbar/SearchBar.jsx";
import CommentSection from "./organism/commentsection/CommentSection.jsx";
import Footer from "./organism/footer/Footer.jsx";
import Header from "./organism/header/Header.jsx";
import NovelGrid from "./organism/novelgrid/NovelGrid.jsx";
import ProductList from "./organism/productlist/ProductList.jsx";
import { expandProps, getComponentEntry, COMPONENT_REGISTRY } from "./registry/componentRegistry.js";
import PortalTemplate from "./template/portal/PortalTemplate.jsx";
import NanaNovelHome from "./template/nananovel/NanaNovelHome.jsx";
import NovelProfile from "./template/nananovel/NovelProfile.jsx";
import ChapterRead from "./template/nananovel/ChapterRead.jsx";
import BakulPetiHome from "./template/bakulpeti/BakulPetiHome.jsx";
import ProductProfile from "./template/bakulpeti/ProductProfile.jsx";
import WebAuthPage from "./template/auth/WebAuthPage.jsx";
import ProfilAdminPage from "./template/profiladmin/ProfilAdminPage.jsx";
import { buildPageDocument, documentToState } from "./organism/webbuilder/pageDocument.js";
import PageRenderer from "./organism/webbuilder/PageRenderer.jsx";
import {
  adminLogin,
  adminLogout,
  adminMe,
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
  adminChangePassword,
  adminListUsers,
  adminSetUserStatus,
  uploadImage,
} from "./api/portalApi.js";

const INITIAL_PAGES = [
  { id: "beranda", label: "Beranda", isBuiltin: true, mode: "template", replacementSlug: "" },
  { id: "profil-novel", label: "Profil Novel", isBuiltin: true, mode: "template", replacementSlug: "" },
  { id: "baca-novel", label: "Baca Novel", isBuiltin: true, mode: "template", replacementSlug: "" },
];

const INITIAL_ITEMS = {
  beranda: [],
  "profil-novel": [],
  "baca-novel": [],
};

const entryFor = (value) => getComponentEntry(COMPONENT_REGISTRY, value);

const navigate = (path) => {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

const parseRoute = () => {
  if (window.location.hash.startsWith("#/")) {
    window.history.replaceState(null, "", window.location.hash.slice(1));
  }
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts.length === 0 || parts[0] === "portal") return { name: "portal", params: {} };
  if (parts[0] === "dashboard") return { name: "dashboard", params: {} };
  if (parts[0] === "profil-admin") return { name: "profil-admin", params: {} };
  if (parts[0] === "nananovel") {
    if (parts[1] === "profil-novel" && parts[2]) return { name: "novel-profile", params: { slug: parts[2] } };
    if (parts[1] === "baca" && parts[2] && parts[3]) return { name: "chapter-read", params: { slug: parts[2], number: parts[3] } };
    if (parts[1] === "login") return { name: "web-auth", params: { web: "nananovel", mode: "login" } };
    if (parts[1] === "daftar") return { name: "web-auth", params: { web: "nananovel", mode: "register" } };
    return { name: "nananovel-home", params: { q: initialQuery } };
  }
  if (parts[0] === "bakulpeti") {
    if (parts[1] === "profil-produk" && parts[2]) return { name: "product-profile", params: { slug: parts[2] } };
    if (parts[1] === "login") return { name: "web-auth", params: { web: "bakulpeti", mode: "login" } };
    if (parts[1] === "daftar") return { name: "web-auth", params: { web: "bakulpeti", mode: "register" } };
    return { name: "bakulpeti-home", params: { q: initialQuery } };
  }
  return { name: "portal", params: {} };
};

const rememberReturnTo = (path) => {
  try {
    window.sessionStorage.setItem("portal-return-to", path);
  } catch {
    return;
  }
};

const takeReturnTo = (fallback) => {
  try {
    const value = window.sessionStorage.getItem("portal-return-to");
    window.sessionStorage.removeItem("portal-return-to");
    return value || fallback;
  } catch {
    return fallback;
  }
};

const formatRupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
};

const formatDateOnly = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const formatRelativeTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return "baru saja";
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} hari lalu`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} bulan lalu`;
  return `${Math.floor(diffMonths / 12)} tahun lalu`;
};

const isWithinDays = (value, days) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() < days * 24 * 60 * 60 * 1000;
};

const mapNovelCard = (novel) => {
  const lastChapter = novel.last_chapter || null;
  const chapterInfo = lastChapter
    ? `Chapter ${lastChapter.number} · ${formatRelativeTime(lastChapter.created_at)}`
    : "";
  const badges = [];
  if (lastChapter && isWithinDays(lastChapter.created_at, 7)) {
    badges.push({ text: "Baru", bgColor: "#22c55e", textColor: "#111827" });
  }
  return {
    slug: novel.slug,
    coverSrc: novel.cover_url || "",
    title: novel.title,
    chapterInfo,
    badges,
  };
};

const readInputValue = (input) => (typeof input === "string" ? input : input && input.target ? input.target.value : "");

const renderPlaced = (item) => {
  const itemProps = item.props || {};
  if (item.component === "button") {
    return (
      <Button
        fullWidth
        shape={itemProps.shape}
        bgColor={itemProps.bgColor || "#f97316"}
        textColor={itemProps.textColor || "#ffffff"}
        radius={itemProps.radius}
        fontSize={itemProps.fontSize}
        borderColor={itemProps.borderColor}
        borderWidth={itemProps.borderWidth}
      >
        Button Contoh
      </Button>
    );
  }
  if (item.component === "text") {
    return (
      <Text
        as="p"
        size="lg"
        bold
        textColor={itemProps.textColor || "#f9fafb"}
        bgColor={itemProps.bgColor}
        radius={itemProps.radius}
        fontSize={itemProps.fontSize}
      >
        Text Contoh Judul Novel
      </Text>
    );
  }
  if (item.component === "input") {
    return <Input placeholder="Input contoh" fullWidth radius={itemProps.radius} fontSize={itemProps.fontSize} borderColor={itemProps.borderColor} borderWidth={itemProps.borderWidth} />;
  }
  if (item.component === "badge") {
    return <Badge text="Badge Contoh" bgColor={itemProps.bgColor} textColor={itemProps.textColor} radius={itemProps.radius} fontSize={itemProps.fontSize} borderColor={itemProps.borderColor} borderWidth={itemProps.borderWidth} />;
  }
  if (item.component === "divider") {
    return <Divider thickness={itemProps.thickness || 2} color={itemProps.color} pattern={itemProps.pattern} variant={itemProps.variant} orientation={itemProps.orientation} neonStyle={itemProps.neonStyle} showNodes={itemProps.showNodes} />;
  }
  if (item.component === "slider") {
    return <Slider value={50} trackColor={itemProps.trackColor || "#4b5563"} fillColor={itemProps.fillColor || "#f97316"} thumbColor={itemProps.thumbColor} thumbSize={itemProps.thumbSize} trackHeight={itemProps.trackHeight} />;
  }
  if (item.component === "toggle") {
    return <Toggle checked onColor={itemProps.onColor || "#f97316"} offColor={itemProps.offColor} thumbColor={itemProps.thumbColor} thumbSize={itemProps.thumbSize} trackHeight={itemProps.trackHeight} neonStyle={itemProps.neonStyle} />;
  }
  if (item.component === "photoplace") {
    return <PhotoPlace src={itemProps.src || ""} alt={itemProps.alt || ""} ratio={itemProps.ratio || "16x9"} shape={itemProps.shape} radius={itemProps.radius} diameter={itemProps.diameter} objectFit={itemProps.objectFit} bgColor={itemProps.bgColor} fallbackColor={itemProps.fallbackColor} borderColor={itemProps.borderColor} borderWidth={itemProps.borderWidth} loading={itemProps.loading} fetchPriority={itemProps.fetchPriority} />;
  }
  if (item.component === "progressring") {
    return (
      <ProgressRing
        label="Progress Contoh"
        progress={itemProps.progress}
        size={itemProps.size}
        strokeWidth={itemProps.strokeWidth}
        fontSize={itemProps.fontSize}
        primaryColor={itemProps.primaryColor || "#00f2fe"}
        secondaryColor={itemProps.secondaryColor || "#a855f7"}
        textColor={itemProps.textColor}
        showValue={itemProps.showValue !== false}
        animate={itemProps.animate !== false}
        duration={itemProps.duration}
      />
    );
  }
  const expanded = expandProps(itemProps);
  if (item.component === "searchbar") {
    return (
      <SearchBar
        placeholder="Cari novel..."
        buttonText="Cari"
        gap={expanded.gap}
        inputProps={expanded.inputProps}
        buttonProps={{ bgColor: "#f97316", textColor: "#ffffff", ...(expanded.buttonProps || {}) }}
      />
    );
  }
  if (item.component === "formfield") {
    return <FormField label="Form Field" placeholder="Isi di sini" {...expanded} />;
  }
  if (item.component === "novelpreview") {
    return <NovelPreview title="Judul Novel Contoh" chapterInfo="Chapter 12" badges={["Fantasy"]} {...expanded} />;
  }
  if (item.component === "productbar") {
    return (
      <ProductBar
        name="Peti Kayu Contoh"
        material="Kayu Jati"
        length={60}
        width={40}
        height={30}
        stockText="Stok 10"
        priceText="Rp150.000"
        {...expanded}
      />
    );
  }
  if (item.component === "header") {
    return <Header titleFirst="Nana" titleSecond="Novel" firstColor="#f97316" secondColor="#f9fafb" searchPlaceholder="Cari novel..." {...expanded} />;
  }
  if (item.component === "footer") {
    return <Footer titleFirst="Nana" titleSecond="Novel" firstColor="#f97316" secondColor="#f9fafb" description="Deskripsi web contoh." copyrightText="© 2026 NanaNovel" {...expanded} />;
  }
  if (item.component === "novelgrid") {
    return (
      <NovelGrid
        title="Rekomendasi"
        novels={[
          { title: "Novel Contoh A", chapterInfo: "Chapter 5", badges: ["Fantasy"] },
          { title: "Novel Contoh B", chapterInfo: "Chapter 9", badges: ["Romance"] },
          { title: "Novel Contoh C", chapterInfo: "Chapter 2", badges: ["Action"] },
        ]}
        {...expanded}
      />
    );
  }
  if (item.component === "productlist") {
    return (
      <ProductList
        title="Produk Terbaru"
        products={[
          { name: "Peti Kayu A", material: "Kayu Jati", length: 60, width: 40, height: 30, stockText: "Stok 10", priceText: "Rp150.000" },
          { name: "Peti Kayu B", material: "Kayu Mahoni", length: 80, width: 50, height: 40, stockText: "Stok 4", priceText: "Rp225.000" },
        ]}
        {...expanded}
      />
    );
  }
  if (item.component === "commentsection") {
    return (
      <CommentSection
        countText="1 komentar"
        comments={[{ authorName: "Pembaca Contoh", timeText: "2 jam lalu", commentText: "Komentar contoh di sini." }]}
        {...expanded}
      />
    );
  }
  return (
    <Text as="p" size="sm" textColor="#f9fafb">
      {item.component}
    </Text>
  );
};

const clampPageSizeValue = (value, fallback) => {
  if (value === null || value === undefined || value === "") return fallback;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(24, Math.max(1, Math.round(numeric)));
};

const useWebTheme = (web, fallbackAccent, fallbackBase, fallbackPageSize = 6) => {
  const [theme, setTheme] = useState({ accent: fallbackAccent, base: fallbackBase, pageSize: fallbackPageSize });
  useEffect(() => {
    let cancelled = false;
    getTheme(web)
      .then((data) => {
        if (!cancelled && data.theme) {
          setTheme({
            accent: data.theme.accent,
            base: data.theme.base,
            pageSize: clampPageSizeValue(data.theme.pageSize, fallbackPageSize),
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [web, fallbackPageSize]);
  const preset = BASE_THEMES.find((entry) => entry.value === theme.base) || BASE_THEMES[0];
  return { accent: theme.accent, preset, pageSize: clampPageSizeValue(theme.pageSize, fallbackPageSize) };
};

const useWebUser = (web) => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    let cancelled = false;
    webMe(web)
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [web]);
  const logout = async () => {
    try {
      await webLogout(web);
    } catch {
      setUser(null);
      return;
    }
    setUser(null);
  };
  return { user, setUser, logout };
};


let portalConfigPromise = null;

const usePortalLogo = (key) => {
  const [logo, setLogo] = useState({ logoSvg: "", logoAlt: "" });
  useEffect(() => {
    let cancelled = false;
    if (!portalConfigPromise) {
      portalConfigPromise = getPortalConfig().catch(() => ({ boxes: [] }));
    }
    portalConfigPromise.then((data) => {
      const box = (data.boxes || []).find((entry) => entry.key === key);
      if (!cancelled && box) {
        setLogo({ logoSvg: box.logoSvg || "", logoAlt: box.logoAlt || "" });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [key]);
  return {
    ...logo,
    logoProps: { size: "lg", bgTransparency: 100 },
  };
};

const useBuiltinReplacement = (web, builtinSlug) => {
  const [replacementDocument, setReplacementDocument] = useState(null);
  useEffect(() => {
    let cancelled = false;
    getPage(web, builtinSlug)
      .then(async (data) => {
        const builtinPage = data.page;
        if (cancelled || !builtinPage || builtinPage.mode !== "webbuilder" || !builtinPage.replacement_slug) {
          return;
        }
        const replacement = await getPage(web, builtinPage.replacement_slug);
        if (!cancelled && replacement.page && replacement.page.config && replacement.page.config.version) {
          setReplacementDocument(replacement.page.config);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [web, builtinSlug]);
  return replacementDocument;
};

const BuilderPageView = ({ pageDocument, preset }) => (
  <div style={{ backgroundColor: preset.bg, color: preset.text, minHeight: "100vh", padding: 16, boxSizing: "border-box" }}>
    <PageRenderer document={pageDocument} renderItem={renderPlaced} entryFor={entryFor} base={preset} />
  </div>
);

const NanaNovelHomePage = ({ initialQuery = "" }) => {
  const logo = usePortalLogo("nananovel");
  const { accent, preset, pageSize } = useWebTheme("nananovel", "#facc15", "hitam", 6);
  const { user, logout } = useWebUser("nananovel");
  const replacementDocument = useBuiltinReplacement("nananovel", "beranda");
  const [novels, setNovels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [bookmarks, setBookmarks] = useState([]);
  const [continueReading, setContinueReading] = useState([]);
  const [carouselNovels, setCarouselNovels] = useState([]);
  const [updatedNovels, setUpdatedNovels] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let cancelled = false;
    listNovels({ limit: 5 })
      .then((data) => {
        if (!cancelled) setCarouselNovels((data.novels || []).map(mapNovelCard));
      })
      .catch(() => {});
    listNovels({ sort: "updated", limit: 6 })
      .then((data) => {
        if (!cancelled) setUpdatedNovels((data.novels || []).map(mapNovelCard));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    listNovelCategories()
      .then((data) => {
        if (!cancelled) setCategories(data.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setBookmarks([]);
      setContinueReading([]);
      return;
    }
    let cancelled = false;
    listBookmarks()
      .then((data) => {
        if (cancelled) return;
        setBookmarks((data.novels || []).map(mapNovelCard));
      })
      .catch(() => {});
    listHistory()
      .then((data) => {
        if (cancelled) return;
        setContinueReading(
          (data.history || [])
            .filter((entry) => entry.chapter_number)
            .map((entry) => ({
              slug: entry.novel_slug,
              coverSrc: entry.cover_url || "",
              title: entry.novel_title,
              chapterInfo: `Chapter ${entry.chapter_number}`,
              chapterNumber: entry.chapter_number,
              badges: [],
            }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    listNovels({ q: appliedQuery, tag: activeCategory, page, limit: pageSize })
      .then((data) => {
        if (cancelled) return;
        setNovels((data.novels || []).map(mapNovelCard));
        const total = data.pagination ? data.pagination.total : 0;
        setTotalPages(Math.max(1, Math.ceil(total / pageSize)));
      })
      .catch(() => {
        if (!cancelled) setNovels([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [appliedQuery, activeCategory, page, pageSize]);

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }

  return (
    <NanaNovelHome
      base={preset}
      novels={novels}
      isLoading={isLoading}
      searchValue={query}
      onSearchChange={(input) => setQuery(readInputValue(input))}
      onSearch={(value) => {
        setAppliedQuery(typeof value === "string" ? value : query);
        setPage(1);
      }}
      categories={categories}
      activeCategory={activeCategory}
      onCategoryChange={(value) => {
        setActiveCategory(value);
        setPage(1);
      }}
      bookmarks={bookmarks}
      onBookmarkClick={(novel) => navigate(`/nananovel/profil-novel/${novel.slug}`)}
      carouselNovels={carouselNovels}
      onCarouselClick={(novel) => navigate(`/nananovel/profil-novel/${novel.slug}`)}
      updatedNovels={updatedNovels}
      onUpdatedClick={(novel) => navigate(`/nananovel/profil-novel/${novel.slug}`)}
      continueReading={continueReading}
      onContinueClick={(entry) => navigate(`/nananovel/baca/${entry.slug}/${entry.chapterNumber}`)}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={setPage}
      onNovelClick={(novel) => navigate(`/nananovel/profil-novel/${novel.slug}`)}
      isLoggedIn={Boolean(user)}
      userName={user ? user.username : ""}
      onLogin={() => {
        rememberReturnTo("/nananovel");
        navigate("/nananovel/login");
      }}
      onLogout={logout}
      onLogoClick={() => navigate("/nananovel")}
      headerProps={logo}
      footerProps={logo}
      accentColor={accent}
      bgColor={preset.bg}
      textColor={preset.text}
    />
  );
};

const NovelProfilePage = ({ slug }) => {
  const logo = usePortalLogo("nananovel");
  const { accent, preset } = useWebTheme("nananovel", "#facc15", "hitam");
  const replacementDocument = useBuiltinReplacement("nananovel", "profil-novel");
  const { user, logout } = useWebUser("nananovel");
  const [novel, setNovel] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [commentValue, setCommentValue] = useState("");
  const [isCommentLoading, setIsCommentLoading] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsBookmarked(false);
      return;
    }
    let cancelled = false;
    listBookmarks()
      .then((data) => {
        if (!cancelled) {
          setIsBookmarked((data.novels || []).some((novel) => novel.slug === slug));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, slug]);

  const handleToggleBookmark = async () => {
    if (!user) {
      rememberReturnTo(`/nananovel/profil-novel/${slug}`);
      navigate("/nananovel/login");
      return;
    }
    setIsBookmarkLoading(true);
    try {
      if (isBookmarked) {
        await removeBookmark(slug);
        setIsBookmarked(false);
      } else {
        await addBookmark(slug);
        setIsBookmarked(true);
      }
    } catch {
      setIsBookmarkLoading(false);
      return;
    }
    setIsBookmarkLoading(false);
  };

  const loadComments = () => {
    listComments(slug)
      .then((data) => {
        setComments(
          (data.comments || []).map((comment) => ({
            authorName: comment.username,
            timeText: formatDate(comment.created_at),
            commentText: comment.body,
          }))
        );
      })
      .catch(() => {});
  };

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    Promise.all([getNovel(slug), listChapters(slug)])
      .then(([novelData, chapterData]) => {
        if (cancelled) return;
        const found = novelData.novel;
        setNovel({
          coverSrc: found.cover_url || "",
          title: found.title,
          badges: (found.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean),
          chapterText: `${(chapterData.chapters || []).length} chapter`,
          synopsis: found.synopsis || "",
          author: found.author || "",
          releaseYear: found.release_year || null,
          status: found.status || "Ongoing",
          chapterCount: (chapterData.chapters || []).length,
          views: Number(found.views) || 0,
        });
        setChapters(
          (chapterData.chapters || []).map((chapter) => ({
            value: chapter.number,
            label: chapter.title || `Chapter ${chapter.number}`,
            timeText: formatDateOnly(chapter.created_at),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    loadComments();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleSubmitComment = async (value) => {
    const body = typeof value === "string" ? value : commentValue;
    if (!body || !body.trim()) return;
    setIsCommentLoading(true);
    try {
      await postComment(slug, body.trim());
      setCommentValue("");
      loadComments();
    } catch {
      setIsCommentLoading(false);
      return;
    }
    setIsCommentLoading(false);
  };

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }

  return (
    <NovelProfile
      novel={novel}
      chapters={chapters}
      comments={comments}
      isLoading={isLoading}
      notFound={notFound}
      onChapterSelect={(number) => navigate(`/nananovel/baca/${slug}/${number}`)}
      isBookmarked={isBookmarked}
      isBookmarkLoading={isBookmarkLoading}
      onToggleBookmark={handleToggleBookmark}
      isLoggedIn={Boolean(user)}
      userStatus={user ? user.status || "active" : "active"}
      userName={user ? user.username : ""}
      commentValue={commentValue}
      onCommentChange={(input) => setCommentValue(readInputValue(input))}
      onSubmitComment={handleSubmitComment}
      isCommentLoading={isCommentLoading}
      onGuestLogin={() => {
        rememberReturnTo(`/nananovel/profil-novel/${slug}`);
        navigate("/nananovel/login");
      }}
      onLogin={() => {
        rememberReturnTo(`/nananovel/profil-novel/${slug}`);
        navigate("/nananovel/login");
      }}
      onLogout={logout}
      onLogoClick={() => navigate("/nananovel")}
      headerProps={logo}
      footerProps={logo}
      onSearch={(value) => navigate(`/nananovel?q=${encodeURIComponent(typeof value === "string" ? value : "")}`)}
      accentColor={accent}
      bgColor={preset.bg}
      textColor={preset.text}
    />
  );
};

const ChapterReadPage = ({ slug, number }) => {
  const logo = usePortalLogo("nananovel");
  const { accent, preset } = useWebTheme("nananovel", "#facc15", "hitam");
  const replacementDocument = useBuiltinReplacement("nananovel", "baca-novel");
  const { user, logout } = useWebUser("nananovel");
  const [data, setData] = useState(null);
  const [novelTitle, setNovelTitle] = useState("");
  const [chapterOptions, setChapterOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentValue, setCommentValue] = useState("");
  const [isCommentLoading, setIsCommentLoading] = useState(false);

  const loadComments = () => {
    listComments(slug)
      .then((result) => {
        setComments(
          (result.comments || []).map((comment) => ({
            authorName: comment.username,
            timeText: formatDate(comment.created_at),
            commentText: comment.body,
          }))
        );
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadComments();
  }, [slug]);

  const handleSubmitComment = async (value) => {
    const body = typeof value === "string" ? value : commentValue;
    if (!body || !body.trim()) return;
    setIsCommentLoading(true);
    try {
      await postComment(slug, body.trim());
      setCommentValue("");
      loadComments();
    } catch {
      setIsCommentLoading(false);
      return;
    }
    setIsCommentLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setNotFound(false);
    getChapter(slug, number)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    getNovel(slug, { countView: false })
      .then((result) => {
        if (!cancelled && result.novel) setNovelTitle(result.novel.title);
      })
      .catch(() => {});
    listChapters(slug)
      .then((result) => {
        if (!cancelled) {
          setChapterOptions(
            (result.chapters || []).map((chapter) => ({
              value: chapter.number,
              label: chapter.title || `Chapter ${chapter.number}`,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug, number]);

  useEffect(() => {
    if (user && data && data.chapter) {
      recordHistory(slug, Number(number)).catch(() => {});
    }
  }, [user, data, slug, number]);

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }

  return (
    <ChapterRead
      novelTitle={novelTitle}
      chapterTitle={data && data.chapter ? data.chapter.title : ""}
      content={data && data.chapter ? data.chapter.content : ""}
      prevChapter={data ? data.prev : null}
      nextChapter={data ? data.next : null}
      chapters={chapterOptions}
      currentChapterNumber={Number(number)}
      onChapterSelect={(nextNumber) => navigate(`/nananovel/baca/${slug}/${nextNumber}`)}
      isLoading={isLoading}
      notFound={notFound}
      onPrev={() => data && data.prev && navigate(`/nananovel/baca/${slug}/${data.prev.number}`)}
      onNext={() => data && data.next && navigate(`/nananovel/baca/${slug}/${data.next.number}`)}
      onBack={() => navigate(`/nananovel/profil-novel/${slug}`)}
      onNovelClick={() => navigate(`/nananovel/profil-novel/${slug}`)}
      isLoggedIn={Boolean(user)}
      userStatus={user ? user.status || "active" : "active"}
      userName={user ? user.username : ""}
      comments={comments}
      commentValue={commentValue}
      onCommentChange={(input) => setCommentValue(readInputValue(input))}
      onSubmitComment={handleSubmitComment}
      isCommentLoading={isCommentLoading}
      onGuestLogin={() => {
        rememberReturnTo(`/nananovel/baca/${slug}/${number}`);
        navigate("/nananovel/login");
      }}
      onLogin={() => {
        rememberReturnTo(`/nananovel/baca/${slug}/${number}`);
        navigate("/nananovel/login");
      }}
      onLogout={logout}
      onLogoClick={() => navigate("/nananovel")}
      headerProps={logo}
      footerProps={logo}
      onSearch={(value) => navigate(`/nananovel?q=${encodeURIComponent(typeof value === "string" ? value : "")}`)}
      accentColor={accent}
      bgColor={preset.bg}
      textColor={preset.text}
    />
  );
};

const BakulPetiHomePage = ({ initialQuery = "" }) => {
  const logo = usePortalLogo("bakulpeti");
  const { accent, preset, pageSize } = useWebTheme("bakulpeti", "#38bdf8", "putih", 5);
  const { user, logout } = useWebUser("bakulpeti");
  const replacementDocument = useBuiltinReplacement("bakulpeti", "beranda");
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let cancelled = false;
    listProducts({ featured: 1, limit: 5 })
      .then((data) => {
        if (cancelled) return;
        setFeaturedProducts(
          (data.products || []).map((product) => ({
            slug: product.slug,
            name: product.name,
            description: product.description || "",
          }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    listProductCategories()
      .then((data) => {
        if (!cancelled) setCategories(data.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    listProducts({ q: appliedQuery, category: activeCategory, page, limit: pageSize })
      .then((data) => {
        if (cancelled) return;
        setProducts(
          (data.products || []).map((product) => ({
            slug: product.slug,
            photoSrc: product.photo_url || "",
            name: product.name,
            length: Number(product.length_cm) || null,
            width: Number(product.width_cm) || null,
            height: Number(product.height_cm) || null,
            stockText: `Stok ${product.stock}`,
            priceText: formatRupiah(product.price),
            outOfStock: Number(product.stock) <= 0,
          }))
        );
        const total = data.pagination ? data.pagination.total : 0;
        setTotalPages(Math.max(1, Math.ceil(total / pageSize)));
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [appliedQuery, activeCategory, page, pageSize]);

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }

  return (
    <BakulPetiHome
      base={preset}
      products={products}
      featuredProducts={featuredProducts}
      onFeaturedClick={(product) => navigate(`/bakulpeti/profil-produk/${product.slug}`)}
      isLoading={isLoading}
      searchValue={query}
      onSearchChange={(input) => setQuery(readInputValue(input))}
      onSearch={(value) => {
        setAppliedQuery(typeof value === "string" ? value : query);
        setPage(1);
      }}
      categories={categories}
      activeCategory={activeCategory}
      onCategoryChange={(value) => {
        setActiveCategory(value);
        setPage(1);
      }}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={setPage}
      onProductClick={(product) => navigate(`/bakulpeti/profil-produk/${product.slug}`)}
      isLoggedIn={Boolean(user)}
      userName={user ? user.username : ""}
      onLogin={() => {
        rememberReturnTo("/bakulpeti");
        navigate("/bakulpeti/login");
      }}
      onLogout={logout}
      onLogoClick={() => navigate("/bakulpeti")}
      headerProps={logo}
      footerProps={logo}
      accentColor={accent}
      bgColor={preset.bg}
      textColor={preset.text}
    />
  );
};

const ProductProfilePage = ({ slug }) => {
  const logo = usePortalLogo("bakulpeti");
  const { accent, preset } = useWebTheme("bakulpeti", "#38bdf8", "putih");
  const replacementDocument = useBuiltinReplacement("bakulpeti", "profil-produk");
  const { user, logout } = useWebUser("bakulpeti");
  const [product, setProduct] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isContactsLoading, setIsContactsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getProduct(slug)
      .then((data) => {
        if (cancelled || !data.product) return;
        const found = data.product;
        setProduct({
          photos: found.photo_url ? [found.photo_url] : [],
          name: found.name,
          stockText: `Stok ${found.stock}`,
          length: Number(found.length_cm) || null,
          width: Number(found.width_cm) || null,
          height: Number(found.height_cm) || null,
          priceText: formatRupiah(found.price),
          description: "Peti kayu UMKM lokal. Login untuk membuka kontak penjual dan memesan langsung.",
        });
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!user) {
      setContacts([]);
      return;
    }
    let cancelled = false;
    setIsContactsLoading(true);
    getProductContacts(slug)
      .then((data) => {
        if (!cancelled) {
          setContacts((data.contacts || []).map((contact) => ({ label: contact.type, value: contact.value })));
        }
      })
      .catch(() => {
        if (!cancelled) setContacts([]);
      })
      .finally(() => {
        if (!cancelled) setIsContactsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, user]);

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }

  return (
    <ProductProfile
      product={product}
      contacts={contacts}
      isLoading={isLoading}
      notFound={notFound}
      isLoggedIn={Boolean(user)}
      userName={user ? user.username : ""}
      isContactsLoading={isContactsLoading}
      onUnlockContacts={() => {
        rememberReturnTo(`/bakulpeti/profil-produk/${slug}`);
        navigate("/bakulpeti/login");
      }}
      onLogin={() => {
        rememberReturnTo(`/bakulpeti/profil-produk/${slug}`);
        navigate("/bakulpeti/login");
      }}
      onLogout={logout}
      onLogoClick={() => navigate("/bakulpeti")}
      headerProps={logo}
      footerProps={logo}
      onSearch={(value) => navigate(`/bakulpeti?q=${encodeURIComponent(typeof value === "string" ? value : "")}`)}
      accentColor={accent}
      bgColor={preset.bg}
      textColor={preset.text}
    />
  );
};

const WebAuthContainer = ({ web, mode }) => {
  const isNanaNovel = web === "nananovel";
  const logo = usePortalLogo(web);
  const { accent, preset } = useWebTheme(web, isNanaNovel ? "#facc15" : "#38bdf8", isNanaNovel ? "hitam" : "putih");
  const [errorText, setErrorText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const homePath = isNanaNovel ? "/nananovel" : "/bakulpeti";

  const handleSubmit = async (form) => {
    setErrorText("");
    if (mode === "register" && form.password !== form.confirmPassword) {
      setErrorText("Ulangi password tidak sama.");
      return;
    }
    setIsLoading(true);
    try {
      if (mode === "register") {
        await webRegister(web, form.username, form.password);
      } else {
        await webLogin(web, form.username, form.password);
      }
      navigate(takeReturnTo(homePath));
    } catch (error) {
      setErrorText(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <WebAuthPage
      logoSvg={logo.logoSvg}
      logoAlt={logo.logoAlt}
      logoProps={logo.logoProps}
      mode={mode}
      titleSecond={isNanaNovel ? "NanaNovel" : "Bakul Peti"}
      firstColor={accent}
      secondColor={preset.text}
      errorText={errorText}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onSwitchMode={() => navigate(mode === "register" ? `${homePath}/login` : `${homePath}/daftar`)}
      onBack={() => navigate(homePath)}
      bgColor={preset.bg}
    />
  );
};

const mapNovelForManagement = (novel) => ({
  slug: novel.slug,
  title: novel.title,
  synopsis: novel.synopsis || "",
  coverUrl: novel.cover_url || "",
  tags: novel.tags || "",
  status: novel.status || "Ongoing",
  author: novel.author || "",
  releaseYear: novel.release_year || null,
});

const mapProductForManagement = (product) => ({
  slug: product.slug,
  name: product.name,
  category: product.category || "",
  material: product.material || "",
  description: product.description || "",
  featured: Boolean(product.featured),
  photoUrl: product.photo_url || "",
  stock: Number(product.stock) || 0,
  price: Number(product.price) || 0,
  lengthCm: Number(product.length_cm) || 0,
  widthCm: Number(product.width_cm) || 0,
  heightCm: Number(product.height_cm) || 0,
});

const ManagementContainer = ({ web, accentColor, baseTheme, onUploadImage }) => {
  const [novels, setNovels] = useState([]);
  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState({});
  const [users, setUsers] = useState([]);
  const [portalBoxes, setPortalBoxes] = useState([]);

  const refreshNovels = () =>
    listNovels({ limit: 100 })
      .then((data) => setNovels((data.novels || []).map(mapNovelForManagement)))
      .catch(() => {});

  const refreshProducts = () =>
    listProducts({ limit: 100 })
      .then((data) => setProducts((data.products || []).map(mapProductForManagement)))
      .catch(() => {});

  const refreshProfile = () =>
    getProfilAdmin()
      .then((data) => setProfile(data.profile || {}))
      .catch(() => {});

  const refreshUsers = () => {
    if (web !== "nananovel" && web !== "bakulpeti") {
      setUsers([]);
      return Promise.resolve();
    }
    return adminListUsers(web)
      .then((data) => setUsers(data.users || []))
      .catch(() => {});
  };

  useEffect(() => {
    refreshNovels();
    refreshProducts();
    refreshProfile();
    getPortalConfig()
      .then((data) => setPortalBoxes(data.boxes || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [web]);

  const handleSaveNovel = async (draft, isNew, slug) => {
    const payload = {
      title: draft.title,
      synopsis: draft.synopsis,
      coverUrl: draft.coverUrl,
      tags: draft.tags,
      status: draft.status || "Ongoing",
      author: draft.author || "",
      releaseYear: draft.releaseYear === "" ? null : Number(draft.releaseYear),
    };
    const data = isNew ? await adminCreateNovel(payload) : await adminUpdateNovel(slug, payload);
    await refreshNovels();
    return mapNovelForManagement(data.novel);
  };

  const handleDeleteNovel = async (slug) => {
    await adminDeleteNovel(slug);
    await refreshNovels();
  };

  const handleLoadChapters = async (slug) => {
    const data = await listChapters(slug);
    return (data.chapters || []).map((chapter) => ({ number: chapter.number, title: chapter.title || "" }));
  };

  const handleLoadChapter = async (slug, number) => {
    const data = await getChapter(slug, number);
    return {
      number: data.chapter.number,
      title: data.chapter.title || "",
      content: data.chapter.content || "",
    };
  };

  const handleSaveChapter = async (novelSlug, draft, isNew) => {
    if (isNew) {
      await adminCreateChapter(novelSlug, { number: draft.number, title: draft.title, content: draft.content });
    } else {
      await adminUpdateChapter(novelSlug, draft.number, { title: draft.title, content: draft.content });
    }
  };

  const handleDeleteChapter = async (novelSlug, number) => {
    await adminDeleteChapter(novelSlug, number);
  };

  const handleLoadProductContacts = async (slug) => {
    const data = await adminGetProductContacts(slug);
    return data.contacts || [];
  };

  const handleSaveProduct = async (payload, isNew, slug) => {
    const data = isNew ? await adminCreateProduct(payload) : await adminUpdateProduct(slug, payload);
    await refreshProducts();
    return mapProductForManagement(data.product);
  };

  const handleDeleteProduct = async (slug) => {
    await adminDeleteProduct(slug);
    await refreshProducts();
  };

  const handleSetUserStatus = async (user, status) => {
    await adminSetUserStatus(web, user.id, status);
    await refreshUsers();
  };

  const handleSaveProfile = async (nextProfile) => {
    const data = await adminSaveProfilAdmin(nextProfile);
    setProfile(data.profile || nextProfile);
  };

  const handleSavePortalBoxes = async (boxes) => {
    const data = await adminSavePortalConfig(boxes);
    setPortalBoxes(data.boxes || []);
    return data.boxes || [];
  };

  const handleUploadPortalLogo = async (key, filename, dataBase64) => {
    const data = await adminUploadPortalLogo(key, filename, dataBase64);
    if (data.boxes && data.boxes.length > 0) {
      setPortalBoxes(data.boxes);
    }
    return data;
  };

  return (
    <ManagementPage
      web={web}
      novels={novels}
      onLoadChapters={handleLoadChapters}
      onLoadChapter={handleLoadChapter}
      onSaveNovel={handleSaveNovel}
      onDeleteNovel={handleDeleteNovel}
      onSaveChapter={handleSaveChapter}
      onDeleteChapter={handleDeleteChapter}
      products={products}
      onLoadProductContacts={handleLoadProductContacts}
      onSaveProduct={handleSaveProduct}
      onDeleteProduct={handleDeleteProduct}
      profile={profile}
      onSaveProfile={handleSaveProfile}
      portalBoxes={portalBoxes}
      onSavePortalBoxes={handleSavePortalBoxes}
      onUploadPortalLogo={handleUploadPortalLogo}
      users={users}
      onSetUserStatus={handleSetUserStatus}
      onUploadImage={onUploadImage}
      onChangePassword={(currentPassword, newPassword) => adminChangePassword(currentPassword, newPassword)}
      accentColor={accentColor}
      baseTheme={baseTheme}
    />
  );
};

const ProfilAdminPublicPage = () => {
  const { accent, preset } = useWebTheme("profiladmin", "#8b5cf6", "hitam");
  const replacementDocument = useBuiltinReplacement("profiladmin", "beranda");
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getProfilAdmin()
      .then((data) => {
        if (!cancelled) setProfile(data.profile || null);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (replacementDocument) {
    return <BuilderPageView pageDocument={replacementDocument} preset={preset} />;
  }
  const hasContent =
    profile && (profile.firstName || (Array.isArray(profile.sections) && profile.sections.length > 0));
  if (!hasContent) {
    return <ProfilAdminPage accentColor={accent} />;
  }
  return (
    <ProfilAdminPage
      firstName={profile.firstName || ""}
      lastName={profile.lastName || ""}
      roleTags={profile.roleTags || []}
      locationTags={profile.locationTags || []}
      summary={profile.summary || ""}
      photos={profile.photos || []}
      sections={profile.sections || []}
      contacts={profile.contacts || []}
      appearance={profile.appearance || {}}
      accentColor={accent}
    />
  );
};

const DashboardPage = () => {
  const [admin, setAdmin] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [pages, setPages] = useState(INITIAL_PAGES);
  const [activePageId, setActivePageId] = useState("beranda");
  const [itemsByPage, setItemsByPage] = useState(INITIAL_ITEMS);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [armedComponent, setArmedComponent] = useState("");
  const [activePanelTab, setActivePanelTab] = useState("components");
  const [mode, setMode] = useState("edit");
  const [device, setDevice] = useState("desktop");
  const [pendingDeletePageId, setPendingDeletePageId] = useState("");
  const [activeWeb, setActiveWeb] = useState("nananovel");
  const [themeByWeb, setThemeByWeb] = useState({
    nananovel: { accent: "#f97316", base: "hitam", pageSize: 6 },
    bakulpeti: { accent: "#f97316", base: "hitam", pageSize: 5 },
    profiladmin: { accent: "#f97316", base: "hitam", pageSize: 6 },
  });
  const activeTheme = themeByWeb[activeWeb] || { accent: "#f97316", base: "hitam", pageSize: 6 };
  const themeColor = activeTheme.accent;
  const basePreset = BASE_THEMES.find((entry) => entry.value === activeTheme.base) || BASE_THEMES[0];
  const [activeTab, setActiveTab] = useState("webbuilder");
  const [savedPages, setSavedPages] = useState(INITIAL_PAGES);
  const [savedItemsByPage, setSavedItemsByPage] = useState(INITIAL_ITEMS);
  const [regionsByWeb, setRegionsByWeb] = useState({});
  const [savedRegionsByWeb, setSavedRegionsByWeb] = useState({});
  const [backendSlugs, setBackendSlugs] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    adminMe()
      .then((data) => setAdmin(data.user))
      .catch(() => setAdmin(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!admin || activeWeb === "portal") return;
    let cancelled = false;
    listPages(activeWeb)
      .then((data) => {
        if (cancelled) return;
        const backendPages = data.pages || [];
        if (backendPages.length === 0) {
          setBackendSlugs([]);
          return;
        }
        const nextPages = backendPages.map((page) => ({
          id: page.slug,
          label: page.title,
          isBuiltin: Boolean(page.is_builtin),
          mode: page.mode === "webbuilder" ? "webbuilder" : "template",
          replacementSlug: page.replacement_slug || "",
        }));
        const nextItems = {};
        let nextRegions = null;
        for (const page of backendPages) {
          const state = documentToState(page.config || {});
          nextItems[page.slug] = state.items;
          if (!nextRegions) nextRegions = state.regions;
        }
        setPages(nextPages);
        setSavedPages(nextPages);
        setItemsByPage(nextItems);
        setSavedItemsByPage(nextItems);
        setRegionsByWeb((previous) => ({ ...previous, [activeWeb]: nextRegions }));
        setSavedRegionsByWeb((previous) => ({ ...previous, [activeWeb]: nextRegions }));
        setBackendSlugs(backendPages.map((page) => page.slug));
        setActivePageId(nextPages[0].id);
      })
      .catch(() => setSaveStatus("Backend tidak terjangkau, memakai data lokal."));
    getTheme(activeWeb)
      .then((data) => {
        if (cancelled || !data.theme) return;
        setThemeByWeb((previous) => ({
          ...previous,
          [activeWeb]: {
            accent: data.theme.accent,
            base: data.theme.base,
            pageSize: clampPageSizeValue(data.theme.pageSize, previous[activeWeb]?.pageSize || 6),
          },
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [admin, activeWeb]);

  const items = itemsByPage[activePageId] || [];
  const hasUnsavedChanges =
    JSON.stringify(pages) !== JSON.stringify(savedPages) ||
    JSON.stringify(itemsByPage) !== JSON.stringify(savedItemsByPage) ||
    JSON.stringify(regionsByWeb) !== JSON.stringify(savedRegionsByWeb);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus("Menyimpan ke backend...");
    try {
      const regions = regionsByWeb[activeWeb];
      for (const page of pages) {
        const document = buildPageDocument({ page, items: itemsByPage[page.id] || [], regions });
        if (backendSlugs.includes(page.id)) {
          await savePage(activeWeb, page.id, page.label, document);
        } else {
          await createPage(activeWeb, page.id, page.label, document);
        }
      }
      for (const slug of backendSlugs) {
        const wasBuiltin = savedPages.some((page) => page.id === slug && page.isBuiltin);
        if (!wasBuiltin && !pages.some((page) => page.id === slug)) {
          await deletePage(activeWeb, slug);
        }
      }
      setBackendSlugs(pages.map((page) => page.id));
      setSavedPages(pages);
      setSavedItemsByPage(itemsByPage);
      setSavedRegionsByWeb(regionsByWeb);
      setSaveStatus("Tersimpan di database.");
    } catch (error) {
      setSaveStatus(`Gagal menyimpan: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetPageMode = async (pageId, mode, replacementSlug) => {
    const previousPages = pages;
    const nextPages = pages.map((page) =>
      page.id === pageId ? { ...page, mode, replacementSlug: replacementSlug || "" } : page
    );
    setPages(nextPages);
    if (mode === "webbuilder" && !replacementSlug) {
      setSaveStatus("Pilih halaman pengganti dulu untuk mengaktifkan versi WebBuilder.");
      return;
    }
    try {
      await setPageMode(activeWeb, pageId, mode, replacementSlug || "");
      setSavedPages(nextPages);
      setSaveStatus(mode === "webbuilder" ? "Halaman memakai versi WebBuilder." : "Halaman memakai template bawaan.");
    } catch (error) {
      setPages(previousPages);
      setSaveStatus(`Gagal mengubah mode halaman: ${error.message}`);
    }
  };

  const handleUploadImage = async (filename, dataBase64) => {
    const data = await uploadImage(filename, dataBase64);
    return data.url;
  };

  const handleApplyTheme = async (accent, base, pageSize) => {
    const clampedPageSize = clampPageSizeValue(pageSize, activeTheme.pageSize || 6);
    setThemeByWeb({ ...themeByWeb, [activeWeb]: { accent, base, pageSize: clampedPageSize } });
    try {
      await applyTheme(activeWeb, accent, base, clampedPageSize);
      setSaveStatus("Tema tersimpan di database.");
    } catch (error) {
      setSaveStatus(`Tema gagal disimpan: ${error.message}`);
    }
  };

  const handleLogin = async (event) => {
    if (event) {
      event.preventDefault();
    }
    setLoginError("");
    try {
      const data = await adminLogin(loginForm.username, loginForm.password);
      setAdmin(data.user);
    } catch (error) {
      setLoginError(error.message);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await adminLogout();
    } catch {
      setAdmin(null);
      return;
    }
    setAdmin(null);
  };

  const handleAddPage = () => {
    const id = `page-${Date.now()}`;
    setPages([...pages, { id, label: `Page Baru ${pages.length + 1}` }]);
    setItemsByPage({ ...itemsByPage, [id]: [] });
    setActivePageId(id);
    setSelectedItemId("");
  };

  const handleConfirmDeletePage = () => {
    const targetPage = pages.find((page) => page.id === pendingDeletePageId);
    if (targetPage && targetPage.isBuiltin) {
      setPendingDeletePageId("");
      return;
    }
    const usedAsReplacement = pages.some(
      (page) => page.isBuiltin && page.mode === "webbuilder" && page.replacementSlug === pendingDeletePageId
    );
    if (usedAsReplacement) {
      setSaveStatus("Halaman sedang dipakai sebagai pengganti halaman bawaan, switch dulu ke template sebelum menghapus.");
      setPendingDeletePageId("");
      return;
    }
    const nextPages = pages.filter((page) => page.id !== pendingDeletePageId);
    const nextItems = { ...itemsByPage };
    delete nextItems[pendingDeletePageId];
    setPages(nextPages);
    setItemsByPage(nextItems);
    if (activePageId === pendingDeletePageId) {
      setActivePageId(nextPages.length > 0 ? nextPages[0].id : "");
      setSelectedItemId("");
    }
    setPendingDeletePageId("");
  };

  if (!authChecked) {
    return (
      <div style={{ padding: 32, fontFamily: "sans-serif", color: "#f9fafb", background: "#121216", minHeight: "100vh" }}>
        <Text as="p" textColor="#f9fafb">Memeriksa sesi admin...</Text>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: 24, boxSizing: "border-box", fontFamily: "sans-serif", color: "#f9fafb", background: "#121216", height: "100dvh", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, maxWidth: 360, margin: "0 auto" }}>
        <Text as="h1" size="xl" bold textColor="#f9fafb">Login Dashboard Admin</Text>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <FormField label="Username" placeholder="Username admin" value={loginForm.username} onChange={(value) => setLoginForm({ ...loginForm, username: typeof value === "string" ? value : value.target.value })} labelProps={{ htmlFor: "dashboard-admin-username", textColor: "#f97316" }} inputProps={{ id: "dashboard-admin-username", name: "username", autoComplete: "username" }} />
          <FormField label="Password" placeholder="Password admin" value={loginForm.password} onChange={(value) => setLoginForm({ ...loginForm, password: typeof value === "string" ? value : value.target.value })} labelProps={{ htmlFor: "dashboard-admin-password", textColor: "#f97316" }} inputProps={{ id: "dashboard-admin-password", name: "password", type: "password", autoComplete: "current-password" }} />
          {loginError ? <Text as="p" size="sm" textColor="#f87171">{loginError}</Text> : null}
          <Button type="submit" bgColor="#f97316" textColor="#ffffff">Login</Button>
        </form>
      </div>
    );
  }

  return (
    <DashboardTemplate
      activeWeb={activeWeb}
      onWebChange={(value) => {
        setActiveWeb(value);
        if (value === "portal") {
          setActiveTab("management");
        }
      }}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      themeColor={themeColor}
      baseColor={activeTheme.base}
      pageSize={activeTheme.pageSize}
      showPageSize={activeWeb !== "profiladmin" && activeWeb !== "portal"}
      showTheme={activeWeb !== "portal"}
      onApplyTheme={handleApplyTheme}
      onLogout={handleAdminLogout}
    >
      {saveStatus ? (
        <div style={{ padding: "8px 16px" }}>
          <Text as="p" size="sm" textColor="#9ca3af">{saveStatus}</Text>
        </div>
      ) : null}
      {activeTab === "management" || activeWeb === "portal" ? (
        <ManagementContainer
          web={activeWeb}
          accentColor={themeColor}
          baseTheme={basePreset}
          onUploadImage={handleUploadImage}
        />
      ) : (
      <WebBuilder
        pages={pages}
        activePageId={activePageId}
        onPageChange={(id) => {
          setActivePageId(id);
          setSelectedItemId("");
        }}
        onAddPage={handleAddPage}
        onRequestDeletePage={setPendingDeletePageId}
        pendingDeletePageId={pendingDeletePageId}
        onConfirmDeletePage={handleConfirmDeletePage}
        onCancelDeletePage={() => setPendingDeletePageId("")}
        onSetPageMode={handleSetPageMode}
        onUploadImage={handleUploadImage}
        items={items}
        onItemsChange={(next) => setItemsByPage({ ...itemsByPage, [activePageId]: next })}
        regions={regionsByWeb[activeWeb]}
        onRegionsChange={(next) => setRegionsByWeb({ ...regionsByWeb, [activeWeb]: next })}
        selectedItemId={selectedItemId}
        onSelectItem={setSelectedItemId}
        armedComponent={armedComponent}
        onArmComponent={setArmedComponent}
        activePanelTab={activePanelTab}
        onPanelTabChange={setActivePanelTab}
        mode={mode}
        onModeChange={setMode}
        device={device}
        onDeviceChange={setDevice}
        renderPlaced={renderPlaced}
        accentColor={themeColor}
        web={activeWeb}
        baseTheme={basePreset}
        onSave={handleSave}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
      />
      )}
    </DashboardTemplate>
  );
};

const PortalHomePage = () => {
  const [boxes, setBoxes] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getPortalConfig()
      .then((data) => {
        if (!cancelled && data.boxes && data.boxes.length > 0) {
          setBoxes(data.boxes);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PortalTemplate
      boxes={boxes || undefined}
      onBoxClick={(key) => {
        if (key === "nananovel") navigate("/nananovel");
        if (key === "bakulpeti") navigate("/bakulpeti");
        if (key === "profiladmin") navigate("/profil-admin");
        if (key === "dashboardadmin") navigate("/dashboard");
      }}
    />
  );
};

const App = () => {
  const [route, setRoute] = useState(parseRoute);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, [route.name, route.params.slug, route.params.number]);

  useEffect(() => {
    const handleRouteChange = () => setRoute(parseRoute());
    window.addEventListener("popstate", handleRouteChange);
    window.addEventListener("hashchange", handleRouteChange);
    return () => {
      window.removeEventListener("popstate", handleRouteChange);
      window.removeEventListener("hashchange", handleRouteChange);
    };
  }, []);

  useEffect(() => {
    const titleize = (slug) =>
      String(slug || "")
        .split("-")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    const metaByRoute = {
      portal: {
        title: "Portal Belajar",
        description: "Portal Belajar — NanaNovel, katalog peti kayu Bakul Peti, dan Profil Admin.",
      },
      "profil-admin": {
        title: "Wawan Wijanarko - Quality Control & Production Portfolio",
        description:
          "Portofolio resmi dan CV Wawan Wijanarko, lulusan Teknik Kimia Universitas Brawijaya dengan pengalaman Quality Control dan Production di industri manufaktur.",
      },
      "nananovel-home": {
        title: "NanaNovel - Portal Belajar",
        description: "NanaNovel adalah halaman custom untuk membaca cerpen dan cerita fiksi karya penulis.",
      },
      "novel-profile": {
        title: `${titleize(route.params.slug)} - NanaNovel`,
        description: `Baca ${titleize(route.params.slug)} di NanaNovel, Portal Belajar.`,
      },
      "chapter-read": {
        title: `Chapter ${route.params.number} ${titleize(route.params.slug)} - NanaNovel`,
        description: `Baca Chapter ${route.params.number} ${titleize(route.params.slug)} di NanaNovel, Portal Belajar.`,
      },
      "bakulpeti-home": {
        title: "Bakul Peti - Katalog Peti Kayu Kediri",
        description:
          "Katalog peti kayu sengon dari daerah Kediri: peti buah, sayur, telur, cabe, bibit, mangga, tomat, madu, dan peti custom untuk packing pengiriman.",
      },
      "product-profile": {
        title: `${titleize(route.params.slug)} - Bakul Peti`,
        description: `${titleize(route.params.slug)} dari katalog peti kayu Bakul Peti, Portal Belajar.`,
      },
      dashboard: {
        title: "Dashboard Admin - Portal Belajar",
        description: "Area privat untuk mengelola konten Portal Belajar.",
      },
      "web-auth": {
        title: "Login - Portal Belajar",
        description: "Login untuk mengakses fitur Portal Belajar.",
      },
    };
    const meta = metaByRoute[route.name] || metaByRoute.portal;
    document.title = meta.title;
    const setMeta = (selector, attribute, value) => {
      const element = document.querySelector(selector);
      if (element) element.setAttribute(attribute, value);
    };
    const canonicalUrl = `https://portal-belajar.my.id${window.location.pathname}`;
    setMeta("meta[name='description']", "content", meta.description);
    setMeta("meta[property='og:title']", "content", meta.title);
    setMeta("meta[property='og:description']", "content", meta.description);
    setMeta("meta[property='og:url']", "content", canonicalUrl);
    setMeta("meta[name='twitter:title']", "content", meta.title);
    setMeta("meta[name='twitter:description']", "content", meta.description);
    let canonical = document.querySelector("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);
  }, [route.name, route.params.slug, route.params.number]);

  useEffect(() => {
    const isPrivateRoute = route.name === "dashboard" || route.name === "web-auth";
    let robotsMeta = document.querySelector("meta[name='robots']");
    if (isPrivateRoute) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.setAttribute("name", "robots");
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute("content", "noindex, nofollow");
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [route.name]);

  if (route.name === "dashboard") {
    return (
      <Suspense fallback={<div style={{ padding: 32, color: "#f9fafb", background: "#121216", minHeight: "100vh" }}>Memuat dashboard...</div>}>
        <DashboardPage />
      </Suspense>
    );
  }
  if (route.name === "nananovel-home") {
    return <NanaNovelHomePage key={route.params.q || ""} initialQuery={route.params.q || ""} />;
  }
  if (route.name === "novel-profile") {
    return <NovelProfilePage slug={route.params.slug} />;
  }
  if (route.name === "chapter-read") {
    return <ChapterReadPage slug={route.params.slug} number={route.params.number} />;
  }
  if (route.name === "bakulpeti-home") {
    return <BakulPetiHomePage key={route.params.q || ""} initialQuery={route.params.q || ""} />;
  }
  if (route.name === "product-profile") {
    return <ProductProfilePage slug={route.params.slug} />;
  }
  if (route.name === "web-auth") {
    return <WebAuthContainer web={route.params.web} mode={route.params.mode} />;
  }
  if (route.name === "profil-admin") {
    return <ProfilAdminPublicPage />;
  }
  return <PortalHomePage />;
};

export default App;
