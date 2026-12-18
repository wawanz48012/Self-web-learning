import React, { forwardRef, useEffect, useState } from "react";
import PortalBox from "../../molecule/portalbox/PortalBox.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Spinner from "../../atom/spinner/Spinner.jsx";
import NumberGame from "../../organism/numbergame/NumberGame.jsx";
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
    description: "Web novel — login untuk berkomentar & bookmark.",
  },
  {
    key: "bakulpeti",
    titleFirst: "Bakul",
    titleSecond: "Peti",
    firstColor: "#38bdf8",
    secondColor: "#ffffff",
    logoLetter: "B",
    description: "Katalog peti kayu UMKM lokal — login untuk membuka kontak penjual.",
  },
  {
    key: "profiladmin",
    titleFirst: "Profil",
    titleSecond: "Admin",
    firstColor: "#8b5cf6",
    secondColor: "#ffffff",
    logoLetter: "P",
    description: "Mengenal profil web antusias di balik website ini.",
  },
  {
    key: "dashboardadmin",
    titleFirst: "Dashboard",
    titleSecond: "Admin",
    firstColor: "#f97316",
    secondColor: "#ffffff",
    logoLetter: "D",
    description: "Login untuk mengelola portal website.",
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
      showBackendWake = false,
      backendPingUrl = "",
      backendWakeText = "Sedang membangunkan backend, mohon bersabar. Sebagian fungsi mungkin belum dapat diaktifkan",
      backendWakeDelayMs = 800,
      backendWakeTimeoutMs = 60000,
      backendWakeSimulatedMs = 5000,
      copyrightText = "© 2026 Wawan Wijanarko — Portal Belajar",
      bgColor = "",
      motifColor = "",
      gap = 24,
      headerProps = {},
      avatarProps = {},
      titleProps = {},
      subtitleProps = {},
      backendWakeProps = {},
      backendWakeTextProps = {},
      boxProps = {},
      copyrightProps = {},
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(64, Math.max(0, Number(gap) || 0));
    const clampedWakeDelay = Math.min(10000, Math.max(0, Number(backendWakeDelayMs) || 0));
    const clampedWakeTimeout = Math.min(120000, Math.max(1000, Number(backendWakeTimeoutMs) || 60000));
    const clampedWakeSimulated = Math.min(120000, Math.max(0, Number(backendWakeSimulatedMs) || 0));

    const [backendWakeVisible, setBackendWakeVisible] = useState(false);

    useEffect(() => {
      if (!showBackendWake) {
        return undefined;
      }
      let cancelled = false;
      const controller = new AbortController();
      const showTimer = setTimeout(() => {
        if (!cancelled) {
          setBackendWakeVisible(true);
        }
      }, clampedWakeDelay);
      const hideWake = () => {
        clearTimeout(showTimer);
        if (!cancelled) {
          setBackendWakeVisible(false);
        }
      };
      let hideTimer = null;
      let timeoutTimer = null;
      if (backendPingUrl) {
        timeoutTimer = setTimeout(() => controller.abort(), clampedWakeTimeout);
        fetch(backendPingUrl, { signal: controller.signal })
          .then(() => hideWake())
          .catch(() => hideWake());
      } else {
        hideTimer = setTimeout(hideWake, clampedWakeDelay + clampedWakeSimulated);
      }
      return () => {
        cancelled = true;
        clearTimeout(showTimer);
        if (hideTimer) {
          clearTimeout(hideTimer);
        }
        if (timeoutTimer) {
          clearTimeout(timeoutTimer);
        }
        controller.abort();
      };
    }, [showBackendWake, backendPingUrl, clampedWakeDelay, clampedWakeTimeout, clampedWakeSimulated]);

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
        {backendWakeVisible ? (
          <div className="portal__backend-wake" role="status" aria-live="polite" {...backendWakeProps}>
            <Spinner size="lg" color="#e40883" />
            <Text as="p" size="sm" content={backendWakeText} textColor="#9ca3af" {...backendWakeTextProps} />
          </div>
        ) : null}
        <NumberGame />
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
