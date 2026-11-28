const colorProp = (key, label) => ({ key, label, type: "color", default: "" });

const sliderProp = (key, label, min, max, defaultValue, step = 1) => ({
  key,
  label,
  type: "slider",
  min,
  max,
  step,
  default: defaultValue,
});

const toggleProp = (key, label, defaultValue = false) => ({
  key,
  label,
  type: "toggle",
  default: defaultValue,
});

const choiceProp = (key, label, options, defaultValue) => ({
  key,
  label,
  type: "choice",
  options,
  default: defaultValue,
});

export const COMPONENT_REGISTRY = {
  atoms: [
    {
      value: "button",
      label: "Button",
      defaultCols: 4,
      minCols: 2,
      maxCols: 12,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("textColor", "Warna Teks"),
        sliderProp("radius", "Radius", 0, 24, 8),
        sliderProp("fontSize", "Ukuran Huruf", 10, 32, 16),
        colorProp("borderColor", "Warna Border"),
        sliderProp("borderWidth", "Ketebalan Border", 0, 8, 1),
        sliderProp("bgTransparency", "Transparansi Background", 0, 100, 0),
        choiceProp("size", "Ukuran", ["sm", "md", "lg"], "md"),
        choiceProp("shape", "Bentuk", ["rectangle", "circle"], "rectangle"),
        toggleProp("fullWidth", "Lebar Penuh"),
      ],
    },
    {
      value: "text",
      label: "Text",
      defaultCols: 12,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("textColor", "Warna Teks"),
        colorProp("bgColor", "Warna Background"),
        sliderProp("fontSize", "Ukuran Huruf", 10, 96, 16),
        colorProp("borderColor", "Warna Border"),
        sliderProp("borderWidth", "Ketebalan Border", 0, 8, 0),
        sliderProp("lineHeight", "Jarak Baris", 1, 3, 1.5, 0.1),
        sliderProp("radius", "Radius", 0, 100, 0),
        sliderProp("bgTransparency", "Transparansi Background", 0, 100, 0),
        choiceProp("align", "Rata Teks", ["left", "center", "right", "justify"], "left"),
        choiceProp("fontFamily", "Jenis Huruf", ["sans", "serif", "mono", "comic"], "sans"),
        toggleProp("bold", "Tebal"),
        toggleProp("italic", "Miring"),
      ],
    },
    {
      value: "input",
      label: "Input",
      defaultCols: 8,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("textColor", "Warna Teks"),
        colorProp("placeholderColor", "Warna Placeholder"),
        colorProp("borderColor", "Warna Border"),
        sliderProp("borderWidth", "Ketebalan Border", 0, 8, 1),
        sliderProp("radius", "Radius", 0, 24, 8),
        sliderProp("fontSize", "Ukuran Huruf", 10, 32, 16),
        sliderProp("bgTransparency", "Transparansi Background", 0, 100, 0),
        choiceProp("size", "Ukuran", ["sm", "md", "lg"], "md"),
        toggleProp("fullWidth", "Lebar Penuh"),
      ],
    },
    {
      value: "badge",
      label: "Badge",
      defaultCols: 4,
      minCols: 2,
      maxCols: 8,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("textColor", "Warna Teks"),
        colorProp("dotColor", "Warna Titik"),
        colorProp("borderColor", "Warna Border"),
        sliderProp("borderWidth", "Ketebalan Border", 0, 8, 0),
        sliderProp("fontSize", "Ukuran Huruf", 10, 32, 14),
        sliderProp("radius", "Radius", 0, 100, 8),
        sliderProp("bgTransparency", "Transparansi Background", 0, 100, 0),
        choiceProp("shape", "Bentuk", ["pill", "rectangle", "circle"], "pill"),
        choiceProp("size", "Ukuran", ["sm", "md", "lg"], "md"),
        toggleProp("bold", "Tebal"),
        toggleProp("showDot", "Tampilkan Titik"),
        toggleProp("neonStyle", "Gaya Neon"),
      ],
    },
    {
      value: "slider",
      label: "Slider",
      defaultCols: 8,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("trackColor", "Warna Track"),
        colorProp("fillColor", "Warna Isian"),
        colorProp("thumbColor", "Warna Thumb"),
        sliderProp("thumbSize", "Ukuran Thumb", 12, 28, 18),
        sliderProp("trackHeight", "Ketebalan Track", 4, 16, 8),
      ],
    },
    {
      value: "toggle",
      label: "Toggle",
      defaultCols: 4,
      minCols: 2,
      maxCols: 6,
      props: [
        colorProp("onColor", "Warna Aktif"),
        colorProp("offColor", "Warna Nonaktif"),
        colorProp("thumbColor", "Warna Thumb"),
        sliderProp("thumbSize", "Ukuran Thumb", 14, 28, 20),
        sliderProp("trackHeight", "Tinggi Track", 18, 32, 24),
        toggleProp("neonStyle", "Gaya Neon"),
      ],
    },
    {
      value: "divider",
      label: "Divider",
      defaultCols: 24,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("color", "Warna Garis"),
        sliderProp("thickness", "Ketebalan", 1, 8, 2),
        choiceProp("pattern", "Pola", ["straight", "organic", "geometric", "circuit"], "straight"),
        choiceProp("variant", "Varian", ["solid", "dashed", "dotted", "gradient", "ornament"], "solid"),
        choiceProp("orientation", "Orientasi", ["horizontal", "vertical"], "horizontal"),
        toggleProp("neonStyle", "Gaya Neon"),
        toggleProp("showNodes", "Tampilkan Node"),
      ],
    },
    {
      value: "photoplace",
      label: "Photo Place",
      defaultCols: 8,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("fallbackColor", "Warna Cadangan"),
        colorProp("borderColor", "Warna Border"),
        sliderProp("borderWidth", "Ketebalan Border", 0, 8, 0),
        sliderProp("radius", "Radius", 0, 100, 8),
        sliderProp("diameter", "Diameter Lingkaran", 24, 200, 48),
        choiceProp("shape", "Bentuk", ["rectangle", "circle"], "rectangle"),
        choiceProp("ratio", "Rasio", ["2x3", "3x4", "9x16", "3x2", "4x3", "16x9", "1x1"], "2x3"),
        choiceProp("objectFit", "Cara Foto Mengisi", ["cover", "contain"], "cover"),
      ],
    },
    {
      value: "radio",
      label: "Radio",
      defaultCols: 4,
      minCols: 2,
      maxCols: 12,
      props: [
        colorProp("accentColor", "Warna Aksen"),
        colorProp("textColor", "Warna Teks"),
        sliderProp("size", "Ukuran Lingkaran", 12, 28, 18),
        choiceProp("layout", "Susunan", ["vertical", "horizontal"], "vertical"),
      ],
    },
  ],
  molecules: [
    {
      value: "searchbar",
      label: "Search Bar",
      defaultCols: 12,
      minCols: 6,
      maxCols: 24,
      props: [
        colorProp("inputProps.bgColor", "Warna Background Input"),
        colorProp("inputProps.textColor", "Warna Teks Input"),
        colorProp("inputProps.borderColor", "Warna Border Input"),
        sliderProp("inputProps.radius", "Radius Input", 0, 24, 8),
        colorProp("buttonProps.bgColor", "Warna Tombol"),
        colorProp("buttonProps.textColor", "Warna Teks Tombol"),
        sliderProp("gap", "Jarak", 0, 24, 8),
      ],
    },
    {
      value: "formfield",
      label: "Form Field",
      defaultCols: 8,
      minCols: 4,
      maxCols: 24,
      props: [
        colorProp("labelProps.textColor", "Warna Label"),
        colorProp("inputProps.bgColor", "Warna Background Input"),
        colorProp("inputProps.textColor", "Warna Teks Input"),
        colorProp("inputProps.borderColor", "Warna Border Input"),
        sliderProp("inputProps.radius", "Radius Input", 0, 24, 8),
        sliderProp("gap", "Jarak", 0, 24, 6),
      ],
    },
    {
      value: "novelpreview",
      label: "Novel Preview",
      defaultCols: 8,
      minCols: 4,
      maxCols: 24,
      props: [
        choiceProp("layout", "Tata Letak", ["card", "row"], "card"),
        sliderProp("photoProps.radius", "Radius Cover", 0, 24, 8),
        colorProp("titleProps.textColor", "Warna Judul"),
        colorProp("infoProps.textColor", "Warna Info Chapter"),
        colorProp("badgeProps.bgColor", "Warna Badge"),
        sliderProp("gap", "Jarak", 0, 24, 8),
      ],
    },
    {
      value: "productbar",
      label: "Bar Produk",
      defaultCols: 12,
      minCols: 6,
      maxCols: 24,
      props: [
        sliderProp("photoProps.radius", "Radius Foto", 0, 24, 8),
        colorProp("titleProps.textColor", "Warna Nama Produk"),
        colorProp("specProps.textColor", "Warna Spesifikasi"),
        colorProp("priceProps.textColor", "Warna Harga"),
        colorProp("badgeProps.bgColor", "Warna Badge"),
        sliderProp("gap", "Jarak", 0, 32, 12),
      ],
    },
  ],
  organisms: [
    {
      value: "header",
      label: "Header",
      defaultCols: 24,
      minCols: 12,
      maxCols: 24,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("firstColor", "Warna Judul 1"),
        colorProp("secondColor", "Warna Judul 2"),
        toggleProp("showDivider", "Tampilkan Divider", true),
        colorProp("dividerProps.color", "Warna Divider"),
        sliderProp("dividerProps.thickness", "Ketebalan Divider", 1, 8, 2),
        sliderProp("gap", "Jarak", 0, 32, 16),
      ],
    },
    {
      value: "footer",
      label: "Footer",
      defaultCols: 24,
      minCols: 12,
      maxCols: 24,
      props: [
        colorProp("bgColor", "Warna Background"),
        colorProp("firstColor", "Warna Judul 1"),
        colorProp("secondColor", "Warna Judul 2"),
        colorProp("descriptionProps.textColor", "Warna Deskripsi"),
        colorProp("copyrightProps.textColor", "Warna Copyright"),
        toggleProp("showDivider", "Tampilkan Divider", true),
        colorProp("dividerProps.color", "Warna Divider"),
        sliderProp("gap", "Jarak", 0, 32, 16),
      ],
    },
    {
      value: "novelgrid",
      label: "Novel Grid",
      defaultCols: 24,
      minCols: 12,
      maxCols: 24,
      props: [
        sliderProp("columns", "Jumlah Kolom", 1, 6, 3),
        colorProp("titleProps.textColor", "Warna Judul"),
        sliderProp("gap", "Jarak", 0, 32, 16),
      ],
    },
    {
      value: "productlist",
      label: "Product List",
      defaultCols: 24,
      minCols: 12,
      maxCols: 24,
      props: [
        colorProp("titleProps.textColor", "Warna Judul"),
        sliderProp("gap", "Jarak", 0, 32, 12),
      ],
    },
    {
      value: "commentsection",
      label: "Comment Section",
      defaultCols: 16,
      minCols: 8,
      maxCols: 24,
      props: [
        colorProp("titleProps.textColor", "Warna Judul"),
        colorProp("countProps.textColor", "Warna Jumlah Komentar"),
        colorProp("dividerProps.color", "Warna Divider"),
        sliderProp("gap", "Jarak", 0, 32, 16),
      ],
    },
  ],
};

export const getComponentEntry = (registry, value) => {
  const groups = [registry.atoms || [], registry.molecules || [], registry.organisms || []];
  for (const group of groups) {
    const found = group.find((entry) => entry.value === value);
    if (found) {
      return found;
    }
  }
  return null;
};

export const defaultPropsFor = (entry) => {
  const result = {};
  (entry && entry.props ? entry.props : []).forEach((prop) => {
    result[prop.key] = prop.default;
  });
  return result;
};

export const expandProps = (flatProps) => {
  const result = {};
  for (const [key, value] of Object.entries(flatProps || {})) {
    if (value === "" || value === undefined || value === null) {
      continue;
    }
    const parts = key.split(".");
    let target = result;
    for (let index = 0; index < parts.length - 1; index += 1) {
      if (!target[parts[index]]) {
        target[parts[index]] = {};
      }
      target = target[parts[index]];
    }
    target[parts[parts.length - 1]] = value;
  }
  return result;
};
