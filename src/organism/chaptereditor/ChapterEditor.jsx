import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import "./ChapterEditor.css";

const ChapterEditor = forwardRef(
  (
    {
      title = "",
      onTitleChange,
      titleLabel = "Judul Chapter",
      titlePlaceholder = "Masukkan judul chapter",
      content = "",
      onContentChange,
      contentLabel = "Isi Chapter",
      contentPlaceholder = "Tulis isi chapter di sini",
      isBold = false,
      isItalic = false,
      onToggleBold,
      onToggleItalic,
      onBack,
      backText = "← Kembali",
      backIcon = null,
      onPublish,
      publishText = "Publish",
      isPublishing = false,
      disabled = false,
      backButtonProps = {},
      titleFieldProps = {},
      contentFieldProps = {},
      boldButtonProps = {},
      italicButtonProps = {},
      publishButtonProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const editorStyle = {
      "--chaptereditor-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["chaptereditor", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={editorStyle} {...props}>
        {onBack ? (
          <div className="chaptereditor__top">
            <Button
              size="sm"
              leftIcon={backIcon}
              onClick={onBack}
              {...backButtonProps}
            >
              {backText}
            </Button>
          </div>
        ) : null}
        <FormField
          label={titleLabel}
          value={title}
          onChange={onTitleChange}
          placeholder={titlePlaceholder}
          disabled={disabled}
          {...titleFieldProps}
        />
        <div className="chaptereditor__toolbar">
          {onToggleBold ? (
            <Button
              size="sm"
              onClick={onToggleBold}
              {...boldButtonProps}
              {...(isBold ? { variant: "primary" } : {})}
            >
              B
            </Button>
          ) : null}
          {onToggleItalic ? (
            <Button
              size="sm"
              onClick={onToggleItalic}
              {...italicButtonProps}
              {...(isItalic ? { variant: "primary" } : {})}
            >
              I
            </Button>
          ) : null}
        </div>
        <FormField
          label={contentLabel}
          value={content}
          onChange={onContentChange}
          placeholder={contentPlaceholder}
          disabled={disabled}
          {...contentFieldProps}
          inputProps={{
            multiline: true,
            rows: 12,
            autoResize: true,
            ...(contentFieldProps.inputProps || {}),
          }}
        />
        {onPublish ? (
          <Button
            fullWidth
            isLoading={isPublishing}
            disabled={disabled}
            onClick={onPublish}
            {...publishButtonProps}
          >
            {publishText}
          </Button>
        ) : null}
      </section>
    );
  }
);

ChapterEditor.displayName = "ChapterEditor";

export default ChapterEditor;
