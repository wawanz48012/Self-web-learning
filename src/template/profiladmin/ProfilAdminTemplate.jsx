import React, { forwardRef, useEffect, useRef, useState } from "react";
import Badge from "../../atom/badge/Badge.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import ProgressRing from "../../atom/progressring/ProgressRing.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoStack from "../../molecule/photostack/PhotoStack.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import CvContact from "../../organism/cvcontact/CvContact.jsx";
import CvTimeline from "../../organism/cvtimeline/CvTimeline.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import "./ProfilAdminTemplate.css";

const FONT_FAMILIES = {
  sans: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'Courier New', monospace",
  comic: "'Comic Sans MS', 'Comic Neue', cursive",
};

const clampNumber = (value, min, max, fallback) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
};

const ParallaxSection = ({ children, className = "", strength = 28, stackIndex = 0 }) => {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const clampedStrength = clampNumber(strength, 0, 40, 28);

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
          else setRevealed(false);
        }
      },
      { threshold: 0, rootMargin: "-12% 0px -18% 0px" }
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
    <div ref={ref} className={combinedClasses} style={{ transitionDelay: `${Math.min(stackIndex, 3) * 0.1}s` }}>
      {children}
    </div>
  );
};

const BrownianBackground = ({ opacity = 1 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let points = [];
    let frame = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      const count = Math.min(70, Math.max(24, Math.floor((width * height) / 22000)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        r: 1.4 + Math.random() * 1.6,
      }));
    };

    const step = () => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      for (const point of points) {
        point.vx += (Math.random() - 0.5) * 0.08;
        point.vy += (Math.random() - 0.5) * 0.08;
        point.vx *= 0.92;
        point.vy *= 0.92;
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0) point.x += width;
        if (point.x > width) point.x -= width;
        if (point.y < 0) point.y += height;
        if (point.y > height) point.y -= height;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 110) {
            ctx.strokeStyle = `rgba(74, 222, 128, ${(0.28 * (1 - distance / 110)).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = "rgba(134, 239, 172, 0.5)";
      for (const point of points) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reducedMotion) frame = window.requestAnimationFrame(step);
    };

    const onResize = () => {
      resize();
      if (reducedMotion) step();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!reducedMotion && !frame) {
        frame = window.requestAnimationFrame(step);
      }
    };

    resize();
    step();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="profiladmin__brownian" style={{ opacity }} aria-hidden="true" />;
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
    const motifTransparency = clampNumber(appearance.bgTransparency, 0, 100, 0);
    const motifTile = motifSize + motifSpacing;
    const useAnimatedBackground = !bgImage;
    const brownianOpacity = Math.min(1, Math.max(0.15, (100 - motifTransparency) / 100));

    const pageStyle = {
      "--profiladmin-gap": `${clampedGap}px`,
      "--profiladmin-accent": accentColor,
      "--profiladmin-text": "#f9fafb",
      "--profiladmin-muted": "#9ca3af",
      backgroundColor: bgColor,
      backgroundImage: bgImage ? `url(${bgImage})` : "none",
      backgroundSize: bgImage ? `${motifTile}px ${motifTile}px` : undefined,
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

    const sectionIcon = (title = "") => {
      if (/karir|kerja/i.test(title)) return ["briefcase", "#a5b4fc"];
      if (/pendidikan|sekolah/i.test(title)) return ["graduation", "#c4b5fd"];
      if (/kepanitiaan|organisasi/i.test(title)) return ["users", "#67e8f9"];
      if (/keahlian|skill/i.test(title)) return ["sparkles", "#f0abfc"];
      return ["sparkles", "#c4b5fd"];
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
        {useAnimatedBackground ? <BrownianBackground opacity={brownianOpacity} /> : null}
        <header className="profiladmin__topbar">
          <span className="profiladmin__topbar-title">Profil Admin</span>
          {appearance && appearance.cvUrl ? (
            <a className="profiladmin__download" href={appearance.cvUrl} download="CV-Wawan-Wijanarko.pdf">
              <Icon name="download" size={18} color="#111827" /> Download CV
            </a>
          ) : null}
        </header>
        <ParallaxSection strength={10} stackIndex={0} className="profiladmin__card">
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
            <ParallaxSection stackIndex={index + 1} className="profiladmin__card">
            <section className="profiladmin__skills">
              <span className="profiladmin__section-icon"><Icon name={sectionIcon(section.title)[0]} size={26} color={sectionIcon(section.title)[1]} /></span>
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
            <ParallaxSection stackIndex={index + 1} className="profiladmin__card">
            <span className="profiladmin__section-icon"><Icon name={sectionIcon(section.title)[0]} size={26} color={sectionIcon(section.title)[1]} /></span>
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
            <ParallaxSection stackIndex={sections.length + 1} className="profiladmin__card">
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
