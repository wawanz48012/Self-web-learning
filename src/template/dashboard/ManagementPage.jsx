import React, { forwardRef, useEffect, useRef, useState } from "react";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import Input from "../../atom/input/Input.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Radio from "../../atom/radio/Radio.jsx";
import Text from "../../atom/text/Text.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import ChapterEditor from "../../organism/chaptereditor/ChapterEditor.jsx";
import Modal from "../../organism/modal/Modal.jsx";
import NovelEditor from "../../organism/noveleditor/NovelEditor.jsx";
import PostList from "../../organism/postlist/PostList.jsx";
import ProductEditor from "../../organism/producteditor/ProductEditor.jsx";
import ProfileCmsForm from "../../organism/profilecmsform/ProfileCmsForm.jsx";
import "./ManagementPage.css";

const fieldValue = (input) =>
  typeof input === "string" ? input : input && input.target ? input.target.value : "";

const parseNumber = (value) => {
  const digits = String(value ?? "").replace(/[^0-9]/g, "");
  return digits ? Number(digits) : 0;
};

const formatRupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const USER_STATUS_META = {
  active: { label: "Aktif", bgColor: "#16a34a" },
  muted: { label: "Mute", bgColor: "#d97706" },
  banned: { label: "Ban", bgColor: "#dc2626" },
};

const formatUserDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
};

const PORTAL_COLORS = ["#facc15", "#38bdf8", "#8b5cf6", "#f97316", "#ff1493", "#16a34a", "#dc2626", "#22d3ee", "#ffffff"];

const EMPTY_NOVEL_DRAFT = { title: "", synopsis: "", tags: "", coverUrl: "", status: "Ongoing", author: "", releaseYear: "" };
const EMPTY_CHAPTER_DRAFT = { number: 1, title: "", content: "" };
const EMPTY_PRODUCT_DRAFT = {
  name: "",
  category: "",
  material: "",
  description: "",
  featured: false,
  photoUrl: "",
  priceText: "",
  stockText: "",
  length: "",
  width: "",
  height: "",
};

const ManagementPage = forwardRef(
  (
    {
      web = "nananovel",
      novels = [],
      onLoadChapters,
      onLoadChapter,
      onSaveNovel,
      onDeleteNovel,
      onSaveChapter,
      onDeleteChapter,
      products = [],
      onLoadProductContacts,
      onSaveProduct,
      onDeleteProduct,
      profile = {},
      onSaveProfile,
      portalBoxes = [],
      onSavePortalBoxes,
      onUploadPortalLogo,
      users = [],
      onSetUserStatus,
      onUploadImage,
      onChangePassword,
      accentColor = "#f97316",
      baseTheme = null,
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [view, setView] = useState("list");
    const [usersOpen, setUsersOpen] = useState(false);
    const [selectedNovelSlug, setSelectedNovelSlug] = useState("");
    const [isNewNovel, setIsNewNovel] = useState(false);
    const [novelDraft, setNovelDraft] = useState(EMPTY_NOVEL_DRAFT);
    const [chapters, setChapters] = useState([]);
    const [chapterDraft, setChapterDraft] = useState(EMPTY_CHAPTER_DRAFT);
    const [isNewChapter, setIsNewChapter] = useState(false);
    const [selectedProductSlug, setSelectedProductSlug] = useState("");
    const [isNewProduct, setIsNewProduct] = useState(false);
    const [productDraft, setProductDraft] = useState(EMPTY_PRODUCT_DRAFT);
    const [contactsDraft, setContactsDraft] = useState([]);
    const [profileDraft, setProfileDraft] = useState(profile);
    const [portalDraft, setPortalDraft] = useState(portalBoxes);
    const [pendingPortalKey, setPendingPortalKey] = useState("");
    const [pendingDelete, setPendingDelete] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [statusText, setStatusText] = useState("");
    const [uploadStatus, setUploadStatus] = useState("");
    const [pendingBan, setPendingBan] = useState(null);
    const [isModerating, setIsModerating] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
    const [passwordStatus, setPasswordStatus] = useState("");
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const coverInputRef = useRef(null);
    const productPhotoInputRef = useRef(null);
    const profilePhotoInputRef = useRef(null);
    const profileBgInputRef = useRef(null);
    const contactIconInputRef = useRef(null);
    const portalLogoInputRef = useRef(null);
    const [pendingContactIconIndex, setPendingContactIconIndex] = useState(-1);

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const base = {
      bg: "#0b0b0f",
      surface: "#26262f",
      panel: "#1c1c24",
      canvas: "#121216",
      text: "#f9fafb",
      muted: "#9ca3af",
      border: "#374151",
      ...(baseTheme || {}),
    };

    const pageStyle = {
      "--management-gap": `${clampedGap}px`,
      "--management-accent-color": accentColor,
      "--management-surface-color": base.surface,
      "--management-panel-color": base.panel,
      "--management-text-color": base.text,
      "--management-muted-color": base.muted,
      "--management-border-color": base.border,
      ...style,
    };

    const combinedClasses = ["management", className].filter(Boolean).join(" ");

    useEffect(() => {
      setView("list");
      setPendingDelete(null);
      setStatusText("");
    }, [web]);

    useEffect(() => {
      setProfileDraft(profile);
    }, [profile]);

    useEffect(() => {
      setPortalDraft(portalBoxes);
    }, [portalBoxes]);

    const loadChapters = async (slug) => {
      if (!onLoadChapters || !slug) {
        setChapters([]);
        return;
      }
      try {
        const loaded = await onLoadChapters(slug);
        setChapters(Array.isArray(loaded) ? loaded : []);
      } catch {
        setChapters([]);
      }
    };

    const handleFileUpload = (event, applyUrl) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (!file || !onUploadImage) {
        return;
      }
      setUploadStatus("Mengupload...");
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const url = await onUploadImage(file.name, String(reader.result || ""));
          applyUrl(url);
          setUploadStatus("Gambar terupload.");
        } catch (error) {
          setUploadStatus(`Upload gagal: ${error.message}`);
        }
      };
      reader.onerror = () => setUploadStatus("Upload gagal: file tidak terbaca.");
      reader.readAsDataURL(file);
    };

    const openNewNovel = () => {
      setNovelDraft(EMPTY_NOVEL_DRAFT);
      setSelectedNovelSlug("");
      setIsNewNovel(true);
      setChapters([]);
      setStatusText("");
      setView("novel");
    };

    const openEditNovel = (novel) => {
      setNovelDraft({
        title: novel.title || "",
        synopsis: novel.synopsis || "",
        tags: novel.tags || "",
        coverUrl: novel.coverUrl || "",
        status: novel.status || "Ongoing",
        author: novel.author || "",
        releaseYear: novel.releaseYear ? String(novel.releaseYear) : "",
      });
      setSelectedNovelSlug(novel.slug);
      setIsNewNovel(false);
      setStatusText("");
      setView("novel");
      loadChapters(novel.slug);
    };

    const handleSaveNovel = async () => {
      if (!novelDraft.title.trim()) {
        setStatusText("Judul novel wajib diisi.");
        return;
      }
      setIsSaving(true);
      setStatusText("Menyimpan novel...");
      try {
        const saved = await onSaveNovel(novelDraft, isNewNovel, selectedNovelSlug);
        if (saved && saved.slug) {
          setSelectedNovelSlug(saved.slug);
          setIsNewNovel(false);
        }
        setStatusText("Novel tersimpan.");
      } catch (error) {
        setStatusText(`Gagal menyimpan novel: ${error.message}`);
      } finally {
        setIsSaving(false);
      }
    };

    const openNewChapter = () => {
      const nextNumber = chapters.reduce((max, chapter) => Math.max(max, Number(chapter.number) || 0), 0) + 1;
      setChapterDraft({ number: nextNumber, title: "", content: "" });
      setIsNewChapter(true);
      setStatusText("");
      setView("chapter");
    };

    const openEditChapter = async (chapter) => {
      setStatusText("");
      let full = chapter;
      if (onLoadChapter && selectedNovelSlug) {
        try {
          full = await onLoadChapter(selectedNovelSlug, chapter.number);
        } catch {
          full = chapter;
        }
      }
      setChapterDraft({
        number: Number(full.number) || Number(chapter.number) || 1,
        title: full.title || "",
        content: full.content || "",
      });
      setIsNewChapter(false);
      setView("chapter");
    };

    const handleSaveChapter = async () => {
      setIsSaving(true);
      setStatusText("Menyimpan chapter...");
      try {
        await onSaveChapter(selectedNovelSlug, chapterDraft, isNewChapter);
        await loadChapters(selectedNovelSlug);
        setStatusText("Chapter tersimpan.");
        setView("novel");
      } catch (error) {
        setStatusText(`Gagal menyimpan chapter: ${error.message}`);
      } finally {
        setIsSaving(false);
      }
    };

    const openNewProduct = () => {
      setProductDraft(EMPTY_PRODUCT_DRAFT);
      setContactsDraft([]);
      setSelectedProductSlug("");
      setIsNewProduct(true);
      setStatusText("");
      setView("product");
    };

    const openEditProduct = async (product) => {
      setProductDraft({
        name: product.name || "",
        category: product.category || "",
        material: product.material || "",
        description: product.description || "",
        featured: Boolean(product.featured),
        photoUrl: product.photoUrl || "",
        priceText: formatRupiah(product.price),
        stockText: String(product.stock ?? ""),
        length: String(product.lengthCm ?? ""),
        width: String(product.widthCm ?? ""),
        height: String(product.heightCm ?? ""),
      });
      setContactsDraft([]);
      setSelectedProductSlug(product.slug);
      setIsNewProduct(false);
      setStatusText("");
      setView("product");
      if (onLoadProductContacts) {
        try {
          const loaded = await onLoadProductContacts(product.slug);
          setContactsDraft(
            (Array.isArray(loaded) ? loaded : []).map((contact) => ({
              type: contact.type || "",
              value: contact.value || "",
            }))
          );
        } catch {
          setContactsDraft([]);
        }
      }
    };

    const handleSaveProduct = async () => {
      if (!productDraft.name.trim()) {
        setStatusText("Nama produk wajib diisi.");
        return;
      }
      setIsSaving(true);
      setStatusText("Menyimpan produk...");
      try {
        const payload = {
          name: productDraft.name,
          category: productDraft.category,
          material: productDraft.material,
          description: productDraft.description,
          photoUrl: productDraft.photoUrl,
          stock: parseNumber(productDraft.stockText),
          price: parseNumber(productDraft.priceText),
          lengthCm: parseNumber(productDraft.length),
          widthCm: parseNumber(productDraft.width),
          heightCm: parseNumber(productDraft.height),
          featured: Boolean(productDraft.featured),
          contacts: contactsDraft.filter((contact) => contact.type.trim() && contact.value.trim()),
        };
        await onSaveProduct(payload, isNewProduct, selectedProductSlug);
        setStatusText("Produk tersimpan.");
        setView("list");
      } catch (error) {
        setStatusText(`Gagal menyimpan produk: ${error.message}`);
      } finally {
        setIsSaving(false);
      }
    };

    const handleSaveProfile = async () => {
      setIsSaving(true);
      setStatusText("Menyimpan profil...");
      try {
        await onSaveProfile(profileDraft);
        setStatusText("Profil tersimpan.");
      } catch (error) {
        setStatusText(`Gagal menyimpan profil: ${error.message}`);
      } finally {
        setIsSaving(false);
      }
    };

    const handleConfirmDelete = async () => {
      if (!pendingDelete) {
        return;
      }
      setIsSaving(true);
      try {
        if (pendingDelete.kind === "novel") {
          await onDeleteNovel(pendingDelete.slug);
          setStatusText("Novel terhapus.");
        } else if (pendingDelete.kind === "chapter") {
          await onDeleteChapter(selectedNovelSlug, pendingDelete.number);
          await loadChapters(selectedNovelSlug);
          setStatusText("Chapter terhapus.");
        } else if (pendingDelete.kind === "product") {
          await onDeleteProduct(pendingDelete.slug);
          setStatusText("Produk terhapus.");
        }
      } catch (error) {
        setStatusText(`Gagal menghapus: ${error.message}`);
      } finally {
        setIsSaving(false);
        setPendingDelete(null);
      }
    };

    const updateContact = (index, changes) => {
      setContactsDraft(contactsDraft.map((contact, i) => (i === index ? { ...contact, ...changes } : contact)));
    };

    const renderNovelList = () => (
      <PostList
        posts={novels.map((novel) => ({ ...novel, photoSrc: novel.coverUrl || "", infoText: novel.tags || "" }))}
        onAdd={openNewNovel}
        addText="Tambah Novel"
        onEdit={openEditNovel}
        onDelete={(novel) => setPendingDelete({ kind: "novel", slug: novel.slug, label: novel.title })}
        emptyTitle="Belum ada novel"
        emptyDescription="Klik Tambah Novel untuk membuat novel pertama."
        editButtonProps={{ textColor: base.text }}
        deleteButtonProps={{ textColor: base.text }}
      />
    );

    const renderNovelEditor = () => (
      <div className="management__editor">
        <NovelEditor
          title={novelDraft.title}
          onTitleChange={(input) => setNovelDraft({ ...novelDraft, title: fieldValue(input) })}
          synopsis={novelDraft.synopsis}
          onSynopsisChange={(input) => setNovelDraft({ ...novelDraft, synopsis: fieldValue(input) })}
          chapters={chapters.map((chapter) => ({
            ...chapter,
            label: chapter.title
              ? /^chapter/i.test(chapter.title)
                ? chapter.title
                : `Chapter ${chapter.number} - ${chapter.title}`
              : `Chapter ${chapter.number}`,
          }))}
          onBack={() => setView("list")}
          onAddChapter={isNewNovel ? undefined : openNewChapter}
          onEditChapter={openEditChapter}
          onDeleteChapter={(chapter) =>
            setPendingDelete({
              kind: "chapter",
              number: chapter.number,
              label: chapter.title || `Chapter ${chapter.number}`,
            })
          }
          disabled={isSaving}
          editButtonProps={{ textColor: base.text }}
          deleteButtonProps={{ textColor: base.text }}
        />
        <FormField
          label="Tags (pisahkan dengan koma)"
          value={novelDraft.tags}
          onChange={(input) => setNovelDraft({ ...novelDraft, tags: fieldValue(input) })}
          placeholder="Fantasy, Romance"
          disabled={isSaving}
        />
        <FormField
          label="Penulis"
          value={novelDraft.author}
          onChange={(input) => setNovelDraft({ ...novelDraft, author: fieldValue(input) })}
          placeholder="Nama penulis"
          disabled={isSaving}
        />
        <FormField
          label="Tahun Rilis"
          value={novelDraft.releaseYear}
          onChange={(input) => setNovelDraft({ ...novelDraft, releaseYear: fieldValue(input) })}
          placeholder="2026"
          disabled={isSaving}
        />
        <div className="management__field">
          <Text as="span" size="sm" bold>
            Status Novel
          </Text>
          <Radio
            options={[
              { label: "Ongoing", value: "Ongoing" },
              { label: "Tamat", value: "Tamat" },
            ]}
            value={novelDraft.status}
            onChange={(value) => setNovelDraft({ ...novelDraft, status: value })}
            disabled={isSaving}
            layout="horizontal"
            accentColor={accentColor}
            textColor={base.text}
          />
        </div>
        <div className="management__upload">
          <Text as="span" size="sm" bold>
            Cover Novel
          </Text>
          <div className="management__upload-row">
            <PhotoPlace src={novelDraft.coverUrl} alt={novelDraft.title} shape="rectangle" ratio="3x4" />
            <Button
              size="sm"
              onClick={() => coverInputRef.current && coverInputRef.current.click()}
              disabled={isSaving}
            >
              Upload Cover
            </Button>
            {novelDraft.coverUrl ? (
              <Button
                size="sm"
                bgTransparency={100}
                textColor={base.text}
                onClick={() => setNovelDraft({ ...novelDraft, coverUrl: "" })}
                disabled={isSaving}
              >
                Hapus Cover
              </Button>
            ) : null}
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Upload cover novel"
            className="management__file-input"
            onChange={(event) => handleFileUpload(event, (url) => setNovelDraft((previous) => ({ ...previous, coverUrl: url })))}
          />
        </div>
        <Button fullWidth isLoading={isSaving} disabled={isSaving} onClick={handleSaveNovel}>
          Simpan
        </Button>
      </div>
    );

    const renderChapterEditor = () => (
      <div className="management__editor">
        <Text as="h3" size="lg" bold>
          {`Chapter ${chapterDraft.number}`}
        </Text>
        <ChapterEditor
          title={chapterDraft.title}
          onTitleChange={(input) => setChapterDraft({ ...chapterDraft, title: fieldValue(input) })}
          content={chapterDraft.content}
          onContentChange={(input) => setChapterDraft({ ...chapterDraft, content: fieldValue(input) })}
          onBack={() => setView("novel")}
          onPublish={handleSaveChapter}
          isPublishing={isSaving}
          disabled={isSaving}
        />
      </div>
    );

    const renderProductList = () => (
      <PostList
        posts={products.map((product) => ({ ...product, photoSrc: product.photoUrl || "", title: product.name, infoText: product.category || "" }))}
        onAdd={openNewProduct}
        addText="Tambah Produk"
        onEdit={openEditProduct}
        onDelete={(product) => setPendingDelete({ kind: "product", slug: product.slug, label: product.name })}
        emptyTitle="Belum ada produk"
        emptyDescription="Klik Tambah Produk untuk membuat produk pertama."
        editButtonProps={{ textColor: base.text }}
        deleteButtonProps={{ textColor: base.text }}
      />
    );

    const renderProductEditor = () => (
      <div className="management__editor">
        <ProductEditor
          name={productDraft.name}
          onNameChange={(input) => setProductDraft({ ...productDraft, name: fieldValue(input) })}
          length={productDraft.length}
          onLengthChange={(input) => setProductDraft({ ...productDraft, length: fieldValue(input) })}
          width={productDraft.width}
          onWidthChange={(input) => setProductDraft({ ...productDraft, width: fieldValue(input) })}
          height={productDraft.height}
          onHeightChange={(input) => setProductDraft({ ...productDraft, height: fieldValue(input) })}
          priceText={productDraft.priceText}
          onPriceChange={(input) => setProductDraft({ ...productDraft, priceText: fieldValue(input) })}
          stockText={productDraft.stockText}
          onStockChange={(input) => setProductDraft({ ...productDraft, stockText: fieldValue(input) })}
          material={productDraft.material}
          onMaterialChange={(input) => setProductDraft({ ...productDraft, material: fieldValue(input) })}
          description={productDraft.description}
          onDescriptionChange={(input) => setProductDraft({ ...productDraft, description: fieldValue(input) })}
          featured={productDraft.featured}
          onFeaturedChange={(value) => setProductDraft({ ...productDraft, featured: Boolean(value) })}
          photos={productDraft.photoUrl ? [productDraft.photoUrl] : []}
          onAddPhoto={() => productPhotoInputRef.current && productPhotoInputRef.current.click()}
          onRemovePhoto={() => setProductDraft({ ...productDraft, photoUrl: "" })}
          onBack={() => setView("list")}
          disabled={isSaving}
          priceFieldProps={{ helperText: "Isi angka harga dalam Rupiah" }}
          stockFieldProps={{ helperText: "Isi angka stok" }}
        />
        <input
          ref={productPhotoInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Upload foto produk"
          className="management__file-input"
          onChange={(event) => handleFileUpload(event, (url) => setProductDraft((previous) => ({ ...previous, photoUrl: url })))}
        />
        <FormField
          label="Kategori"
          value={productDraft.category}
          onChange={(input) => setProductDraft({ ...productDraft, category: fieldValue(input) })}
          placeholder="Peti Kecil"
          disabled={isSaving}
        />
        <div className="management__contacts">
          <Text as="span" size="sm" bold>
            Kontak Penjual
          </Text>
          {contactsDraft.map((contact, index) => (
            <div key={index} className="management__contact-row">
              <Input
                value={contact.type}
                onChange={(event) => updateContact(index, { type: event.target.value })}
                placeholder="Jenis kontak"
                disabled={isSaving}
              />
              <Input
                value={contact.value}
                onChange={(event) => updateContact(index, { value: event.target.value })}
                placeholder="Isi kontak"
                disabled={isSaving}
                fullWidth
              />
              <Button
                size="sm"
                bgTransparency={100}
                textColor={base.text}
                onClick={() => setContactsDraft(contactsDraft.filter((entry, i) => i !== index))}
                disabled={isSaving}
              >
                Hapus
              </Button>
            </div>
          ))}
          <Button
            fullWidth
            bgTransparency={100}
            textColor={base.text}
            onClick={() => setContactsDraft([...contactsDraft, { type: "", value: "" }])}
            disabled={isSaving}
          >
            + Tambah Kontak
          </Button>
        </div>
        <Button fullWidth isLoading={isSaving} disabled={isSaving} onClick={handleSaveProduct}>
          Simpan Produk
        </Button>
      </div>
    );

    const renderProfileCms = () => (
      <div className="management__editor">
        <ProfileCmsForm
          profile={profileDraft}
          onChange={setProfileDraft}
          onAddPhoto={() => profilePhotoInputRef.current && profilePhotoInputRef.current.click()}
          onRemovePhoto={(index) =>
            setProfileDraft({
              ...profileDraft,
              photos: (profileDraft.photos || []).filter((photo, i) => i !== index),
            })
          }
          onUploadBackground={() => profileBgInputRef.current && profileBgInputRef.current.click()}
          onPickContactIcon={(index) => {
            setPendingContactIconIndex(index);
            if (contactIconInputRef.current) {
              contactIconInputRef.current.click();
            }
          }}
          onSave={handleSaveProfile}
          isSaving={isSaving}
          disabled={isSaving}
          buttonProps={{ textColor: base.text }}
        />
        <input
          ref={profilePhotoInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Upload foto profil"
          className="management__file-input"
          onChange={(event) =>
            handleFileUpload(event, (url) =>
              setProfileDraft((previous) => ({
                ...previous,
                photos: [...(previous.photos || []), { src: url, alt: "" }],
              }))
            )
          }
        />
        <label className="management__cv-upload">
          Upload CV PDF
          <input
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Upload CV PDF"
            onChange={(event) =>
              handleFileUpload(event, (url) =>
                setProfileDraft((previous) => ({
                  ...previous,
                  appearance: { ...(previous.appearance || {}), cvUrl: url },
                }))
              )
            }
          />
        </label>
        {profileDraft.appearance && profileDraft.appearance.cvUrl ? <p>CV terpasang: {profileDraft.appearance.cvUrl}</p> : null}
        <input
          ref={profileBgInputRef}
          type="file"
          accept=".svg,image/svg+xml"
          aria-label="Upload background SVG"
          className="management__file-input"
          onChange={(event) =>
            handleFileUpload(event, (url) =>
              setProfileDraft((previous) => ({
                ...previous,
                appearance: { ...(previous.appearance || {}), bgSvgUrl: url },
              }))
            )
          }
        />
        <input
          ref={contactIconInputRef}
          type="file"
          accept=".svg,image/svg+xml"
          aria-label="Upload ikon kontak SVG"
          className="management__file-input"
          onChange={(event) =>
            handleFileUpload(event, (url) =>
              setProfileDraft((previous) => ({
                ...previous,
                contacts: (previous.contacts || []).map((contact, i) =>
                  i === pendingContactIconIndex ? { ...contact, iconSvg: url } : contact
                ),
              }))
            )
          }
        />
      </div>
    );

    const handleSetUserStatus = async (user, status) => {
      if (!onSetUserStatus) {
        return;
      }
      setIsModerating(true);
      try {
        await onSetUserStatus(user, status);
        const label = USER_STATUS_META[status] ? USER_STATUS_META[status].label : status;
        setStatusText(`Status ${user.username} diubah jadi ${label}.`);
      } catch (error) {
        setStatusText(`Gagal mengubah status pengguna: ${error.message}`);
      } finally {
        setIsModerating(false);
        setPendingBan(null);
      }
    };

    const updatePortalBox = (key, patch) => {
      setPortalDraft((previous) =>
        previous.map((box) => (box.key === key ? { ...box, ...patch } : box))
      );
    };

    const handleSavePortal = async (boxesToSave) => {
      if (!onSavePortalBoxes) {
        return;
      }
      setIsSaving(true);
      setStatusText("Menyimpan konfigurasi portal...");
      try {
        const saved = await onSavePortalBoxes(boxesToSave || portalDraft);
        if (saved && saved.length > 0) {
          setPortalDraft(saved);
        }
        setStatusText("Konfigurasi portal tersimpan.");
      } catch (error) {
        setStatusText(`Gagal menyimpan konfigurasi portal: ${error.message}`);
      } finally {
        setIsSaving(false);
      }
    };

    const handleRemovePortalLogo = (key) => {
      const nextBoxes = portalDraft.map((box) =>
        box.key === key ? { ...box, logoUrl: "", logoSvg: "" } : box
      );
      setPortalDraft(nextBoxes);
      handleSavePortal(nextBoxes);
    };

    const handlePortalLogoUpload = (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      const key = pendingPortalKey;
      if (!file || !key || !onUploadPortalLogo) {
        return;
      }
      setUploadStatus("Mengupload logo...");
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const result = await onUploadPortalLogo(key, file.name, String(reader.result || ""));
          if (result && result.boxes && result.boxes.length > 0) {
            setPortalDraft(result.boxes);
          }
          setUploadStatus("Logo terupload dan langsung tersimpan.");
        } catch (error) {
          setUploadStatus(`Upload logo gagal: ${error.message}`);
        }
      };
      reader.onerror = () => setUploadStatus("Upload logo gagal: file tidak terbaca.");
      reader.readAsDataURL(file);
    };

    const renderPortalColorSwatches = (box, field, label) => (
      <div className="management__field">
        <Text as="span" size="sm" bold textColor={base.text}>
          {label}
        </Text>
        <div className="management__portal-swatches">
          {PORTAL_COLORS.map((color) => (
            <Button
              key={color}
              size="sm"
              shape="circle"
              bgColor={color}
              textColor="#ffffff"
              className={
                box[field] === color
                  ? "management__portal-swatch management__portal-swatch--selected"
                  : "management__portal-swatch"
              }
              aria-label={`${label} ${color}`}
              disabled={isSaving}
              onClick={() => updatePortalBox(box.key, { [field]: color })}
            >
              {""}
            </Button>
          ))}
        </div>
      </div>
    );

    const renderPortalEditor = () => (
      <div className="management__editor">
        <Text as="h3" size="lg" bold textColor={base.text}>
          Portal Belajar
        </Text>
        <Text as="p" size="sm" textColor={base.muted}>
          Atur empat box di beranda portal. Upload logo langsung tersimpan, perubahan judul,
          warna, dan deskripsi disimpan lewat tombol Simpan di bawah.
        </Text>
        {portalDraft.map((box) => (
          <div key={box.key} className="management__portal-box">
            <div className="management__portal-preview">
              {box.logoSvg || box.logoUrl ? (
                <img
                  className="management__portal-logo"
                  src={box.logoSvg || box.logoUrl}
                  alt={`Logo ${box.titleFirst}${box.titleSecond}`}
                />
              ) : (
                <span
                  className="management__portal-letter"
                  style={{ color: box.firstColor }}
                >
                  {box.logoLetter || "?"}
                </span>
              )}
              <div className="management__portal-preview-title">
                <Text as="span" size="lg" bold textColor={box.firstColor}>
                  {box.titleFirst}
                </Text>
                <Text as="span" size="lg" bold textColor={box.secondColor}>
                  {box.titleSecond}
                </Text>
              </div>
            </div>
            <div className="management__upload-row">
              <Button
                size="sm"
                disabled={isSaving}
                onClick={() => {
                  setPendingPortalKey(box.key);
                  if (portalLogoInputRef.current) {
                    portalLogoInputRef.current.click();
                  }
                }}
              >
                Upload Logo
              </Button>
              {box.logoSvg || box.logoUrl ? (
                <Button
                  size="sm"
                  bgTransparency={100}
                  textColor={base.text}
                  disabled={isSaving}
                  onClick={() => handleRemovePortalLogo(box.key)}
                >
                  Hapus Logo
                </Button>
              ) : null}
            </div>
            <FormField
              label="Judul Awal"
              value={box.titleFirst}
              onChange={(input) => updatePortalBox(box.key, { titleFirst: fieldValue(input) })}
              disabled={isSaving}
              labelProps={{ textColor: base.text }}
            />
            <FormField
              label="Judul Akhir"
              value={box.titleSecond}
              onChange={(input) => updatePortalBox(box.key, { titleSecond: fieldValue(input) })}
              disabled={isSaving}
              labelProps={{ textColor: base.text }}
            />
            {renderPortalColorSwatches(box, "firstColor", "Warna Judul Awal")}
            {renderPortalColorSwatches(box, "secondColor", "Warna Judul Akhir")}
            <FormField
              label="Deskripsi"
              value={box.description}
              onChange={(input) => updatePortalBox(box.key, { description: fieldValue(input) })}
              disabled={isSaving}
              labelProps={{ textColor: base.text }}
            />
          </div>
        ))}
        <input
          ref={portalLogoInputRef}
          type="file"
          accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
          aria-label="Upload logo box portal"
          className="management__file-input"
          onChange={handlePortalLogoUpload}
        />
        <Button
          fullWidth
          isLoading={isSaving}
          disabled={isSaving}
          onClick={() => handleSavePortal()}
        >
          Simpan Konfigurasi Portal
        </Button>
      </div>
    );

    const renderUsers = () => (
      <div className="management__editor">
        <div className="management__users-header">
          <Text as="h3" size="lg" bold textColor={base.text}>
            Pengguna
          </Text>
          <Button
            shape="circle"
            size="sm"
            bgTransparency={100}
            textColor={base.text}
            aria-label={usersOpen ? "Tutup daftar pengguna" : "Buka daftar pengguna"}
            aria-expanded={usersOpen}
            onClick={() => setUsersOpen((open) => !open)}
          >
            {usersOpen ? "▴" : "▾"}
          </Button>
        </div>
        {!usersOpen ? null : users.length > 0 ? (
          <div className="management__users">
            {users.map((user) => {
              const meta = USER_STATUS_META[user.status] || USER_STATUS_META.active;
              return (
                <div key={user.id} className="management__user-row">
                  <div className="management__user-info">
                    <Text as="span" size="md" bold textColor={base.text}>
                      {user.username}
                    </Text>
                    <Text as="span" size="sm" textColor={base.muted}>
                      {`Daftar ${formatUserDate(user.created_at)}`}
                    </Text>
                  </div>
                  <Badge size="sm" bgColor={meta.bgColor} textColor="#ffffff">
                    {meta.label}
                  </Badge>
                  <div className="management__user-actions">
                    {user.status === "muted" ? (
                      <Button size="sm" bgTransparency={100} textColor={base.text} disabled={isModerating} onClick={() => handleSetUserStatus(user, "active")}>
                        Unmute
                      </Button>
                    ) : (
                      <Button size="sm" bgTransparency={100} textColor={base.text} disabled={isModerating || user.status === "banned"} onClick={() => handleSetUserStatus(user, "muted")}>
                        Mute
                      </Button>
                    )}
                    {user.status === "banned" ? (
                      <Button size="sm" bgTransparency={100} textColor={base.text} disabled={isModerating} onClick={() => handleSetUserStatus(user, "active")}>
                        Unban
                      </Button>
                    ) : (
                      <Button size="sm" bgColor="#dc2626" textColor="#ffffff" disabled={isModerating} onClick={() => setPendingBan(user)}>
                        Ban
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Text as="p" size="sm" textColor={base.muted}>
            Belum ada pengguna terdaftar.
          </Text>
        )}
      </div>
    );

    const handleChangePassword = async () => {
      if (!onChangePassword) {
        return;
      }
      setIsChangingPassword(true);
      setPasswordStatus("");
      try {
        await onChangePassword(passwordForm.currentPassword, passwordForm.newPassword);
        setPasswordForm({ currentPassword: "", newPassword: "" });
        setPasswordStatus("Password admin berhasil diganti.");
      } catch (error) {
        setPasswordStatus(`Gagal mengganti password: ${error.message}`);
      } finally {
        setIsChangingPassword(false);
      }
    };

    return (
      <section ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        {onChangePassword ? (
          <div className="management__editor">
            <Text as="h3" size="lg" bold textColor={base.text}>
              Ganti Password Admin
            </Text>
            <FormField
              label="Password Lama"
              type="password"
              placeholder="Password lama"
              value={passwordForm.currentPassword}
              onChange={(input) => setPasswordForm({ ...passwordForm, currentPassword: fieldValue(input) })}
              labelProps={{ textColor: base.text }}
            />
            <FormField
              label="Password Baru"
              type="password"
              placeholder="Password baru (minimal 6 karakter)"
              value={passwordForm.newPassword}
              onChange={(input) => setPasswordForm({ ...passwordForm, newPassword: fieldValue(input) })}
              labelProps={{ textColor: base.text }}
            />
            <Button
              bgColor={accentColor}
              textColor="#111827"
              isLoading={isChangingPassword}
              disabled={isChangingPassword}
              onClick={handleChangePassword}
            >
              Ganti Password
            </Button>
            {passwordStatus ? (
              <Text as="p" size="sm" textColor={base.muted}>
                {passwordStatus}
              </Text>
            ) : null}
          </div>
        ) : null}
        {statusText ? (
          <Text as="p" size="sm" textColor={base.muted}>
            {statusText}
          </Text>
        ) : null}
        {uploadStatus ? (
          <Text as="p" size="sm" textColor={base.muted}>
            {uploadStatus}
          </Text>
        ) : null}
        {web === "nananovel" && view === "list" ? renderNovelList() : null}
        {web === "nananovel" && view === "novel" ? renderNovelEditor() : null}
        {web === "nananovel" && view === "chapter" ? renderChapterEditor() : null}
        {web === "bakulpeti" && view === "list" ? renderProductList() : null}
        {web === "bakulpeti" && view === "product" ? renderProductEditor() : null}
        {(web === "nananovel" || web === "bakulpeti") && view === "list" ? renderUsers() : null}
        {web === "profiladmin" ? renderProfileCms() : null}
        {web === "portal" ? renderPortalEditor() : null}
        <Modal
          isOpen={Boolean(pendingBan)}
          onClose={() => setPendingBan(null)}
          title="Konfirmasi Ban"
          bgColor={base.panel}
        >
          <div className="management__confirm">
            <Text as="p">
              {pendingBan ? `Ban "${pendingBan.username}"? Pengguna ini tidak bisa login lagi dan sesinya langsung diputus.` : ""}
            </Text>
            <div className="management__confirm-actions">
              <Button bgTransparency={100} textColor={base.text} onClick={() => setPendingBan(null)} disabled={isModerating}>
                Batal
              </Button>
              <Button bgColor="#dc2626" textColor="#ffffff" isLoading={isModerating} disabled={isModerating} onClick={() => handleSetUserStatus(pendingBan, "banned")}>
                Ban
              </Button>
            </div>
          </div>
        </Modal>
        <Modal
          isOpen={Boolean(pendingDelete)}
          onClose={() => setPendingDelete(null)}
          title="Konfirmasi Hapus"
          bgColor={base.panel}
        >
          <div className="management__confirm">
            <Text as="p">
              {pendingDelete ? `Hapus "${pendingDelete.label}"? Tindakan ini tidak bisa dibatalkan.` : ""}
            </Text>
            <div className="management__confirm-actions">
              <Button bgTransparency={100} textColor={base.text} onClick={() => setPendingDelete(null)} disabled={isSaving}>
                Batal
              </Button>
              <Button bgColor="#dc2626" textColor="#ffffff" isLoading={isSaving} disabled={isSaving} onClick={handleConfirmDelete}>
                Hapus
              </Button>
            </div>
          </div>
        </Modal>
      </section>
    );
  }
);

ManagementPage.displayName = "ManagementPage";

export default ManagementPage;
