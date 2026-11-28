import React, { forwardRef } from "react";
import PortalBox from "../../molecule/portalbox/PortalBox.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import { CYRA_AVATAR_DATA_URI } from "./cyraAvatar.js";
import "./PortalTemplate.css";

const DEFAULT_BOXES = [
  {
    key: "nananovel",
    titleFirst: "Nana",
    titleSecond: "Novel",
    firstColor: "#facc15",
    secondColor: "#ffffff",
    logoLetter: "N",
    description: "<deskripsi web>",
  },
  {
    key: "bakulpeti",
    titleFirst: "Bakul",
    titleSecond: "Peti",
    firstColor: "#38bdf8",
    secondColor: "#ffffff",
    logoLetter: "B",
    description: "<deskripsi web>",
  },
  {
    key: "profiladmin",
    titleFirst: "Profil",
    titleSecond: "Admin",
    firstColor: "#8b5cf6",
    secondColor: "#ffffff",
    logoLetter: "P",
    description: "<deskripsi web>",
  },
  {
    key: "dashboardadmin",
    titleFirst: "Dashboard",
    titleSecond: "Admin",
    firstColor: "#f97316",
    secondColor: "#ffffff",
    logoLetter: "D",
    description: "<deskripsi web>",
  },
];

const PortalTemplate = forwardRef(
  (
    {
      boxes = DEFAULT_BOXES,
      onBoxClick,
      avatarSrc = CYRA_AVATAR_DATA_URI,
      avatarAlt = "Cyra chibi doll",
      avatarSize = 160,
      titleFirst = "Cyra",
      titleSecond = "—ai",
      firstColor = "#e40883",
      secondColor = "#ffffff",
      subtitle = "Muse AI agent from Meta with persona named Cyra",
      copyrightText = "© 2026 Wawan Wijanarko — Portal Developer",
      bgColor = "",
      motifColor = "",
      gap = 24,
      headerProps = {},
      avatarProps = {},
      titleProps = {},
      subtitleProps = {},
      boxProps = {},
      copyrightProps = {},
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(64, Math.max(0, Number(gap) || 0));

    const pageStyle = {
      "--portal-gap": `${clampedGap}px`,
      ...(bgColor ? { "--portal-bg-color": bgColor } : {}),
      ...(motifColor ? { "--portal-motif-color": motifColor } : {}),
      ...style,
    };

    const combinedClasses = ["portal", className].filter(Boolean).join(" ");

    return (
      <main ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <header className="portal__header" {...headerProps}>
          <PhotoPlace
            shape="circle"
            diameter={avatarSize}
            src={avatarSrc}
            alt={avatarAlt}
            objectFit="contain"
            bgColor="transparent"
            {...avatarProps}
          />
          <div className="portal__heading">
            <div className="portal__title">
              <Text as="span" size="2xl" bold={true} content={titleFirst} textColor={firstColor} {...titleProps} />
              <Text as="span" size="2xl" bold={true} content={titleSecond} textColor={secondColor} {...titleProps} />
            </div>
            {subtitle ? (
              <Text as="p" size="sm" content={subtitle} textColor="#9ca3af" {...subtitleProps} />
            ) : null}
          </div>
        </header>
        <div className="portal__grid">
          {boxes.map((box) => (
            <PortalBox
              key={box.key}
              titleFirst={box.titleFirst}
              titleSecond={box.titleSecond}
              firstColor={box.firstColor}
              secondColor={box.secondColor}
              logoSvg={box.logoSvg || ""}
              logoAlt={box.logoAlt || ""}
              logoLetter={box.logoLetter || ""}
              logoProps={{
                bgColor: `color-mix(in srgb, ${box.firstColor} 18%, transparent)`,
                textColor: box.firstColor,
                ...(box.logoProps || {}),
              }}
              description={box.description || ""}
              descriptionProps={box.descriptionProps || {}}
              onClick={onBoxClick ? () => onBoxClick(box.key) : box.onClick}
              {...boxProps}
            />
          ))}
        </div>
        {copyrightText ? (
          <Text
            as="p"
            size="sm"
            content={copyrightText}
            textColor="#6b7280"
            {...copyrightProps}
          />
        ) : null}
      </main>
    );
  }
);

PortalTemplate.displayName = "PortalTemplate";

export default PortalTemplate;
