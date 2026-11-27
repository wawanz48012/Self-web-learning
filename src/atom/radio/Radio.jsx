import React, { forwardRef, useId } from "react";
import "./Radio.css";

const Radio = forwardRef(
  (
    {
      options = [],
      value = "",
      onChange,
      name = "",
      disabled = false,
      accentColor = "",
      textColor = "",
      size = 18,
      layout = "vertical",
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const generatedName = useId().replace(/:/g, "");
    const groupName = name || `radio-${generatedName}`;
    const clampedSize = Math.min(28, Math.max(12, Number(size) || 18));
    const validLayout = layout === "horizontal" ? "horizontal" : "vertical";

    const radioStyle = {
      "--radio-size": `${clampedSize}px`,
      ...(accentColor ? { "--radio-accent-color": accentColor } : {}),
      ...(textColor ? { "--radio-text-color": textColor } : {}),
      ...style,
    };

    const combinedClasses = ["radio", `radio--${validLayout}`, className]
      .filter(Boolean)
      .join(" ");

    const handleChange = (optionValue) => {
      if (!disabled && onChange) {
        onChange(optionValue);
      }
    };

    return (
      <div ref={ref} className={combinedClasses} style={radioStyle} role="radiogroup" {...props}>
        {options.map((option) => {
          const optionValue = typeof option === "object" ? option.value : option;
          const optionLabel = typeof option === "object" ? option.label : option;
          const isChecked = optionValue === value;
          return (
            <label
              key={String(optionValue)}
              className={isChecked ? "radio__option radio__option--checked" : "radio__option"}
            >
              <input
                type="radio"
                className="radio__input"
                name={groupName}
                value={optionValue}
                checked={isChecked}
                disabled={disabled}
                onChange={() => handleChange(optionValue)}
              />
              <span className="radio__label">{optionLabel}</span>
            </label>
          );
        })}
      </div>
    );
  }
);

Radio.displayName = "Radio";

export default Radio;
