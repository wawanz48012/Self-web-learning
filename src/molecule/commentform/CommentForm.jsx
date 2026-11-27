import React, { forwardRef } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Input from "../../atom/input/Input.jsx";
import Button from "../../atom/button/Button.jsx";
import "./CommentForm.css";

const CommentForm = forwardRef(
  (
    {
      avatarSrc = "",
      avatarAlt = "",
      value = "",
      onChange,
      onSubmit,
      placeholder = "Tuliskan komentar...",
      submitText = "Kirim",
      disabled = false,
      isLoading = false,
      photoProps = {},
      inputProps = {},
      buttonProps = {},
      gap = 10,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));

    const formStyle = {
      "--commentform-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["commentform", className].filter(Boolean).join(" ");

    const handleSubmit = () => {
      if (onSubmit) {
        onSubmit(value);
      }
    };

    return (
      <div ref={ref} className={combinedClasses} style={formStyle} {...props}>
        <PhotoPlace src={avatarSrc} alt={avatarAlt} shape="circle" diameter={40} {...photoProps} />
        <div className="commentform__field">
          <Input
            multiline={true}
            rows={2}
            autoResize={true}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={disabled}
            fullWidth={true}
            {...inputProps}
          />
        </div>
        <Button disabled={disabled} isLoading={isLoading} onClick={handleSubmit} {...buttonProps}>
          {submitText}
        </Button>
      </div>
    );
  }
);

CommentForm.displayName = "CommentForm";

export default CommentForm;
