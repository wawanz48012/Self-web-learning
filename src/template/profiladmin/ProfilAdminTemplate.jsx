import React, { forwardRef } from "react";
import Badge from "../../atom/badge/Badge.jsx";
import ProgressRing from "../../atom/progressring/ProgressRing.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoStack from "../../molecule/photostack/PhotoStack.jsx";
import CvContact from "../../organism/cvcontact/CvContact.jsx";
import CvTimeline from "../../organism/cvtimeline/CvTimeline.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import "./ProfilAdminTemplate.css";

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
      bgColor = "",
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

    const pageStyle = {
      "--profiladmin-gap": `${clampedGap}px`,
      ...(bgColor ? { backgroundColor: bgColor } : {}),
      ...(bgImage ? { backgroundImage: `url(${bgImage})` } : {}),
      ...style,
    };

    const combinedClasses = ["profiladmin", className].filter(Boolean).join(" ");

    const skillRingProps = {
      size: skillProps.size,
      strokeWidth: skillProps.strokeWidth,
      fontSize: skillProps.fontSize,
      textColor: skillProps.textColor || "#111827",
      labelColor: skillProps.labelColor || "#374151",
      showValue: skillProps.showValue,
      primaryColor: skillProps.primaryColor || "#00f2fe",
      secondaryColor: skillProps.secondaryColor || "#a855f7",
    };

    return (
      <main ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <section className="profiladmin__hero">
          <div className="profiladmin__intro">
            {greeting ? (
              <Text as="span" size="sm" {...greetingProps}>
                {greeting}
              </Text>
            ) : null}
            <Text as="h1" size="xl" bold textColor={firstNameColor} {...firstNameProps}>
              {firstName}
            </Text>
            <Text as="h1" size="xl" bold textColor={lastNameColor} {...lastNameProps}>
              {lastName}
            </Text>
            {roleTags.length > 0 ? (
              <div className="profiladmin__tags">
                {roleTags.map((tag, index) => (
                  <Badge key={index} {...tagProps}>
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
            {locationTags.length > 0 ? (
              <div className="profiladmin__tags">
                {locationTags.map((tag, index) => (
                  <Badge key={index} {...tagProps}>
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
            {summary ? (
              <Text as="p" {...summaryProps}>
                {summary}
              </Text>
            ) : null}
          </div>
          {photos.length > 0 ? (
            <PhotoStack photos={photos} {...photoStackProps} />
          ) : null}
        </section>
        {sections.map((section, index) =>
          section.type === "tags" ? (
            <section key={index} className="profiladmin__skills">
              {section.title ? (
                <Text as="h3" size="lg" bold {...(skillProps.titleProps || {})}>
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
                        {...(skillProps.descriptionProps || {})}
                      >
                        {item.description}
                      </Text>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <CvTimeline
              key={index}
              title={section.title}
              items={(section.items || []).map((item) => ({
                badgeText: item.label,
                periodText: item.period,
                descriptionText: item.description,
                segments: item.segments || [],
              }))}
              {...timelineProps}
            />
          )
        )}
        {contacts.length > 0 ? (
          <CvContact contacts={contacts} {...contactProps} />
        ) : null}
        {footer ? <Footer {...footer} /> : null}
      </main>
    );
  }
);

ProfilAdminTemplate.displayName = "ProfilAdminTemplate";

export default ProfilAdminTemplate;
