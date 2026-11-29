import { useState } from "react";
import { clampNumber } from "./useBuilderLayout.js";

const defaultRegionSettings = () => ({
  bgMode: "color",
  bgColor: "",
  gradientColor2: "",
  gradientDirection: "horizontal",
  pattern: { kind: "circuit", size: 24, spacing: 12, rotation: 0, transparency: 70 },
  divider: { show: true, color: "", thickness: 2, pattern: "straight" },
  rows: 4,
  align: "center",
  gap: 8,
  sticky: false,
});

const defaultRegions = () => ({
  header: { enabled: true, items: [], settings: defaultRegionSettings() },
  footer: { enabled: true, items: [], settings: defaultRegionSettings() },
});

const normalizeRegion = (region) => {
  const defaults = defaultRegionSettings();
  const settings = (region && region.settings) || {};
  return {
    enabled: region && region.enabled !== undefined ? Boolean(region.enabled) : true,
    items: (region && region.items) || [],
    settings: {
      ...defaults,
      ...settings,
      pattern: { ...defaults.pattern, ...(settings.pattern || {}) },
      divider: { ...defaults.divider, ...(settings.divider || {}) },
    },
  };
};

const normalizeRegions = (regions) => ({
  header: normalizeRegion(regions && regions.header),
  footer: normalizeRegion(regions && regions.footer),
});

const patternBackground = (pattern) => {
  const kind = pattern.kind || "circuit";
  const size = clampNumber(pattern.size, 4, 96, 24);
  const spacing = clampNumber(pattern.spacing, 0, 64, 12);
  const rotation = clampNumber(pattern.rotation, 0, 180, 0);
  const transparency = clampNumber(pattern.transparency, 0, 95, 70);
  const alpha = Math.round(100 - transparency);
  const ink = `color-mix(in srgb, var(--webbuilder-text-color) ${alpha}%, transparent)`;
  const tile = size + spacing;
  if (kind === "titik") {
    return {
      backgroundImage: `radial-gradient(circle, ${ink} 1.5px, transparent 2px)`,
      backgroundSize: `${tile}px ${tile}px`,
    };
  }
  if (kind === "garis") {
    return {
      backgroundImage: `repeating-linear-gradient(${rotation}deg, ${ink} 0 1px, transparent 1px ${tile}px)`,
    };
  }
  return {
    backgroundImage: `linear-gradient(${rotation}deg, ${ink} 1px, transparent 1px), linear-gradient(${rotation + 90}deg, ${ink} 1px, transparent 1px)`,
    backgroundSize: `${tile}px ${tile}px`,
  };
};

const regionBackgroundStyle = (settings, base) => {
  const bg = settings.bgColor || base.surface;
  if (settings.bgMode === "gradient") {
    const direction =
      settings.gradientDirection === "vertical"
        ? "to bottom"
        : settings.gradientDirection === "diagonal"
          ? "135deg"
          : "to right";
    return {
      backgroundImage: `linear-gradient(${direction}, ${bg}, ${settings.gradientColor2 || bg})`,
    };
  }
  if (settings.bgMode === "pattern") {
    return { backgroundColor: bg, ...patternBackground(settings.pattern || {}) };
  }
  return { backgroundColor: bg };
};

const useBuilderRegions = ({ regions, onRegionsChange, web }) => {
  const [localByWeb, setLocalByWeb] = useState({});
  const effectiveRegions = normalizeRegions(regions || localByWeb[web] || defaultRegions());
  const handleRegionsChange = (next) => {
    if (onRegionsChange) {
      onRegionsChange(next);
    } else {
      setLocalByWeb((previous) => ({ ...previous, [web]: next }));
    }
  };
  return { regions: effectiveRegions, handleRegionsChange };
};

export { defaultRegionSettings, defaultRegions, normalizeRegion, normalizeRegions, regionBackgroundStyle };
export default useBuilderRegions;
