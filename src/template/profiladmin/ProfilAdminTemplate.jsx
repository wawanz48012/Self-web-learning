import React, { forwardRef, useEffect, useRef, useState } from "react";
import Badge from "../../atom/badge/Badge.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import ProgressRing from "../../atom/progressring/ProgressRing.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoStack from "../../molecule/photostack/PhotoStack.jsx";
import CvContact from "../../organism/cvcontact/CvContact.jsx";
import CvTimeline from "../../organism/cvtimeline/CvTimeline.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import "./ProfilAdminTemplate.css";

const FONT_FAMILIES = {
  sans: "system-ui, -apple-system, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'Courier New', monospace",
  comic: "'Comic Sans MS', 'Comic Neue', cursive",
};

const clampNumber = (value, min, max, fallback) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
};

const ParallaxSection = ({ children, className = "", strength = 16 }) => {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const clampedStrength = clampNumber(strength, 0, 40, 16);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setRevealed(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setRevealed(true);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(element);
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const elementCenter = rect.top + rect.height / 2;
      const progress = Math.min(1, Math.max(-1, (viewportHeight / 2 - elementCenter) / viewportHeight));
      element.style.setProperty("--profiladmin-parallax-y", `${(progress * clampedStrength).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [clampedStrength]);

  const combinedClasses = [
    "profiladmin__parallax",
    revealed ? "profiladmin__parallax--revealed" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={combinedClasses}>
      {children}
    </div>
  );
};

const ProfilAdminTemplate = forwardRef(
  (
    {
      greeting = "Halo, aku",
      firstName = "",
      lastName = "",
      firstNameColor = "",
      lastNameColor = "",
      roleTags = [],
      locationTags = [],
      summary = "",
      photos = [],
      sections = [],
      contacts = [],
      appearance = {},
      accentColor = "#8b5cf6",
      bgColor = "#0b0b10",
      bgImage = "",
      footer = null,
      greetingProps = {},
      firstNameProps = {},
      lastNameProps = {},
      tagProps = {},
      summaryProps = {},
      photoStackProps = {},
      timelineProps = {},
      skillProps = {},
      contactProps = {},
      gap = 32,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(80, Math.max(0, Number(gap) || 0));

    const fontFamily = FONT_FAMILIES[appearance.fontFamily] || FONT_FAMILIES.sans;
    const baseFontSize = clampNumber(appearance.fontSize, 10, 32, 16);
    const motifSize = clampNumber(appearance.bgSize, 16, 320, 80);
    const motifSpacing = clampNumber(appearance.bgSpacing, 0, 160, 24);
    const motifRotation = clampNumber(appearance.bgRotation, 0, 360, 0);
    const motifTransparency = clampNumber(appearance.bgTransparency, 0, 100, 0);
    const motifAlpha = Math.round((100 - motifTransparency) * 0.4);
    const motifTile = motifSize + motifSpacing;
    const motifColor = `color-mix(in srgb, ${accentColor} ${motifAlpha}%, transparent)`;
    const motifImage = bgImage
      ? `url(${bgImage})`
      : `repeating-linear-gradient(${motifRotation}deg, ${motifColor} 0 1px, transparent 1px ${motifTile}px), repeating-linear-gradient(${motifRotation + 90}deg, ${motifColor} 0 1px, transparent 1px ${motifTile}px), radial-gradient(circle, ${motifColor} 1.5px, transparent 2px)`;

    const pageStyle = {
      "--profiladmin-gap": `${clampedGap}px`,
      "--profiladmin-accent": accentColor,
      "--profiladmin-text": "#f9fafb",
      "--profiladmin-muted": "#9ca3af",
      backgroundColor: bgColor,
      backgroundImage: motifImage,
      backgroundSize: bgImage ? undefined : `${motifTile}px ${motifTile}px, ${motifTile}px ${motifTile}px, ${motifTile}px ${motifTile}px`,
      color: "#f9fafb",
      fontFamily,
      fontSize: `${baseFontSize}px`,
      ...style,
    };

    const darkTimelineProps = {
      dotColor: accentColor,
      lineColor: `color-mix(in srgb, ${accentColor} 45%, transparent)`,
      titleProps: { textColor: "#f9fafb", ...(timelineProps.titleProps || {}) },
      periodProps: { textColor: "#9ca3af", ...(timelineProps.periodProps || {}) },
      descriptionProps: { textColor: "#e5e7eb", ...(timelineProps.descriptionProps || {}) },
      badgeButtonProps: {
        bgColor: `color-mix(in srgb, ${accentColor} 22%, #1b1b21)`,
        textColor: "#f9fafb",
        ...(timelineProps.badgeButtonProps || {}),
      },
      activeBadgeButtonProps: {
        bgColor: accentColor,
        textColor: "#ffffff",
        ...(timelineProps.activeBadgeButtonProps || {}),
      },
    };

    const darkContactProps = {
      bgColor: "#1b1b21",
      openBorderColor: accentColor,
      titleProps: { textColor: "#f9fafb", ...(contactProps.titleProps || {}) },
      labelProps: { textColor: "#f9fafb", ...(contactProps.labelProps || {}) },
      valueProps: { textColor: "#e5e7eb", ...(contactProps.valueProps || {}) },
      iconProps: { bgColor: accentColor, ...(contactProps.iconProps || {}) },
    };

    const combinedClasses = ["profiladmin", className].filter(Boolean).join(" ");

    const skillRingProps = {
      size: skillProps.size,
      strokeWidth: skillProps.strokeWidth,
      fontSize: skillProps.fontSize,
      textColor: skillProps.textColor || "#ffffff",
      labelColor: skillProps.labelColor || "#e5e7eb",
      showValue: skillProps.showValue,
      primaryColor: skillProps.primaryColor || "#00f2fe",
      secondaryColor: skillProps.secondaryColor || "#a855f7",
    };

    const darkTagProps = {
      bgColor: `color-mix(in srgb, ${accentColor} 22%, #1b1b21)`,
      textColor: "#f9fafb",
      ...tagProps,
    };

    const sectionDivider = (
      <Divider
        className="profiladmin__divider"
        pattern="straight"
        variant="solid"
        thickness={1}
        color={`color-mix(in srgb, ${accentColor} 55%, transparent)`}
      />
    );

    return (
      <main ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <ParallaxSection strength={10}>
        <section className="profiladmin__hero">
          <div className="profiladmin__intro">
            {greeting ? (
              <Text as="span" size="sm" textColor="#9ca3af" {...greetingProps}>
                {greeting}
              </Text>
            ) : null}
            <Text as="h1" size="xl" bold textColor={firstNameColor || "#ffffff"} {...firstNameProps}>
              {firstName}
            </Text>
            <Text as="h1" size="xl" bold textColor={lastNameColor || accentColor} {...lastNameProps}>
              {lastName}
            </Text>
            {roleTags.length > 0 ? (
              <div className="profiladmin__tags">
                {roleTags.map((tag, index) => (
                  <Badge key={index} {...darkTagProps}>
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
            {locationTags.length > 0 ? (
              <div className="profiladmin__tags">
                {locationTags.map((tag, index) => (
                  <Badge key={index} {...darkTagProps}>
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
            {summary ? (
              <Text as="p" textColor="#e5e7eb" {...summaryProps}>
                {summary}
              </Text>
            ) : null}
          </div>
          {photos.length > 0 ? (
            <PhotoStack photos={photos} {...photoStackProps} />
          ) : null}
        </section>
        </ParallaxSection>
        {sectionDivider}
        {sections.map((section, index) =>
          section.type === "tags" ? (
            <React.Fragment key={index}>
            <ParallaxSection>
            <section className="profiladmin__skills">
              {section.title ? (
                <Text as="h3" size="lg" bold textColor="#f9fafb" {...(skillProps.titleProps || {})}>
                  {section.title}
                </Text>
              ) : null}
              <div className="profiladmin__skills-grid">
                {(section.items || []).map((item, itemIndex) => (
                  <div key={itemIndex} className="profiladmin__skill">
                    <ProgressRing
                      label={item.label}
                      progress={item.percent}
                      {...skillRingProps}
                    />
                    {item.description ? (
                      <Text
                        as="p"
                        size="sm"
                        align="center"
                        segments={item.segments || []}
                        textColor="#e5e7eb" {...(skillProps.descriptionProps || {})}
                      >
                        {item.description}
                      </Text>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
            </ParallaxSection>
            {sectionDivider}
            </React.Fragment>
          ) : (
            <React.Fragment key={index}>
            <ParallaxSection>
            <CvTimeline
              title={section.title}
              items={(section.items || []).map((item) => ({
                badgeText: item.label,
                periodText: item.period,
                descriptionText: item.description,
                segments: item.segments || [],
              }))}
              {...timelineProps}
              {...darkTimelineProps}
            />
            </ParallaxSection>
            {sectionDivider}
            </React.Fragment>
          )
        )}
        {contacts.length > 0 ? (
          <React.Fragment>
            <ParallaxSection>
              <CvContact contacts={contacts} {...contactProps} {...darkContactProps} />
            </ParallaxSection>
            {sectionDivider}
          </React.Fragment>
        ) : null}
        {footer ? <Footer {...footer} /> : null}
      </main>
    );
  }
);

ProfilAdminTemplate.displayName = "ProfilAdminTemplate";

export default ProfilAdminTemplate;
