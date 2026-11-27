import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./CvSkillTags.css";

const CvSkillTags = forwardRef(
  (
    {
      title = "Keahlian",
      skills = [],
      titleProps = {},
      tagButtonProps = {},
      activeTagButtonProps = {},
      descriptionProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [openIndex, setOpenIndex] = useState(-1);

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const sectionStyle = {
      "--cvskilltags-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["cvskilltags", className].filter(Boolean).join(" ");

    const handleToggle = (index) => {
      setOpenIndex(openIndex === index ? -1 : index);
    };

    const activeSkill = openIndex >= 0 ? skills[openIndex] : null;

    return (
      <section ref={ref} className={combinedClasses} style={sectionStyle} {...props}>
        {title ? (
          <Text as="h3" size="lg" bold {...titleProps}>
            {title}
          </Text>
        ) : null}
        <div className="cvskilltags__tags">
          {skills.map((skill, index) => {
            const isOpen = openIndex === index;
            return (
              <Button
                key={index}
                size="sm"
                onClick={() => handleToggle(index)}
                {...tagButtonProps}
                {...(isOpen ? activeTagButtonProps : {})}
              >
                {`${skill.label} ${isOpen ? "▴" : "▾"}`}
              </Button>
            );
          })}
        </div>
        {activeSkill && activeSkill.descriptionText ? (
          <div className="cvskilltags__dropdown">
            <Text
              as="p"
              segments={activeSkill.segments || []}
              {...descriptionProps}
            >
              {activeSkill.descriptionText}
            </Text>
          </div>
        ) : null}
      </section>
    );
  }
);

CvSkillTags.displayName = "CvSkillTags";

export default CvSkillTags;
