import { expandProps } from "../../registry/componentRegistry.js";
import { normalizeRegions } from "./hooks/useBuilderRegions.js";

const PAGE_DOCUMENT_VERSION = 1;

const CONTAINER_COMPONENTS = ["box", "dropdownzone"];

const isContainerComponent = (value) => CONTAINER_COMPONENTS.includes(value);

const normalizeItem = (item) => {
  const normalized = {
    id: item.id,
    component: item.component,
    colStart: item.colStart,
    colWidth: item.colWidth,
    props: expandProps(item.props || {}),
    functionValue: item.functionValue || "",
  };
  if (isContainerComponent(item.component)) {
    normalized.children = (item.children || []).map((child) => normalizeItem(child));
  }
  return normalized;
};

const normalizeItems = (items) => (items || []).map((item) => normalizeItem(item));

const buildPageDocument = ({ page, items, regions, rootProps = {} }) => {
  const normalizedRegions = normalizeRegions(regions);
  return {
    version: PAGE_DOCUMENT_VERSION,
    page: { id: page ? page.id : "", name: page ? page.label || page.name || "" : "" },
    root: { props: { ...rootProps } },
    header: {
      enabled: normalizedRegions.header.enabled,
      settings: normalizedRegions.header.settings,
      items: normalizeItems(normalizedRegions.header.items),
    },
    body: { items: normalizeItems(items) },
    footer: {
      enabled: normalizedRegions.footer.enabled,
      settings: normalizedRegions.footer.settings,
      items: normalizeItems(normalizedRegions.footer.items),
    },
  };
};

const documentToState = (document) => {
  const doc = document || {};
  const regions = normalizeRegions({
    header: doc.header,
    footer: doc.footer,
  });
  return {
    page: {
      id: (doc.page && doc.page.id) || "",
      label: (doc.page && (doc.page.name || doc.page.label)) || "",
    },
    items: normalizeItems(doc.body && doc.body.items),
    regions: {
      header: { ...regions.header, items: normalizeItems(regions.header.items) },
      footer: { ...regions.footer, items: normalizeItems(regions.footer.items) },
    },
    rootProps: { ...((doc.root && doc.root.props) || {}) },
  };
};

const boxBackgroundStyle = (props) => {
  const boxProps = props || {};
  const transparency = Math.min(100, Math.max(0, Number(boxProps.bgTransparency) || 0));
  const radius = Math.min(24, Math.max(0, Number(boxProps.radius) || 0));
  const padding = Math.min(32, Math.max(0, Number(boxProps.padding) || 0));
  const style = {
    borderRadius: `${radius}px`,
    padding: `${padding}px`,
  };
  if (boxProps.bgColor) {
    style.backgroundColor = `color-mix(in srgb, ${boxProps.bgColor} ${100 - transparency}%, transparent)`;
  }
  return style;
};

export { PAGE_DOCUMENT_VERSION, CONTAINER_COMPONENTS, isContainerComponent, normalizeItem, normalizeItems, buildPageDocument, documentToState, boxBackgroundStyle };
