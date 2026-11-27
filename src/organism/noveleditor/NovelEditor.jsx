import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import "./NovelEditor.css";

const NovelEditor = forwardRef(
  (
    {
      title = "",
      onTitleChange,
      titleLabel = "Judul Novel",
      titlePlaceholder = "Masukkan judul novel",
      synopsis = "",
      onSynopsisChange,
      synopsisLabel = "Sinopsis",
      synopsisPlaceholder = "Tulis sinopsis novel",
      chapters = [],
      chapterTitle = "Chapter",
      onBack,
      backText = "← Kembali",
      backIcon = null,
      onAddChapter,
      addChapterText = "Add New Chapter",
      addChapterIcon = null,
      onEditChapter,
      editText = "Edit",
      onDeleteChapter,
      deleteText = "Hapus",
      onSave,
      saveText = "Simpan",
      isSaving = false,
      disabled = false,
      backButtonProps = {},
      titleFieldProps = {},
      synopsisFieldProps = {},
      addButtonProps = {},
      chapterTitleProps = {},
      editButtonProps = {},
      deleteButtonProps = {},
      saveButtonProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const editorStyle = {
      "--noveleditor-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["noveleditor", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={editorStyle} {...props}>
        {onBack ? (
          <div className="noveleditor__top">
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
        <FormField
          label={synopsisLabel}
          value={synopsis}
          onChange={onSynopsisChange}
          placeholder={synopsisPlaceholder}
          disabled={disabled}
          {...synopsisFieldProps}
          inputProps={{
            multiline: true,
            rows: 4,
            autoResize: true,
            ...(synopsisFieldProps.inputProps || {}),
          }}
        />
        {onAddChapter ? (
          <Button
            fullWidth
            leftIcon={addChapterIcon}
            onClick={onAddChapter}
            {...addButtonProps}
          >
            {addChapterText}
          </Button>
        ) : null}
        <Text as="h3" size="lg" bold {...chapterTitleProps}>
          {chapterTitle}
        </Text>
        <div className="noveleditor__chapters">
          {chapters.map((chapter, index) => (
            <div key={index} className="noveleditor__chapter">
              <Text as="span">{chapter.label}</Text>
              <div className="noveleditor__chapter-actions">
                {onEditChapter ? (
                  <Button
                    size="sm"
                    bgTransparency={100}
                    onClick={() => onEditChapter(chapter)}
                    {...editButtonProps}
                  >
                    {editText}
                  </Button>
                ) : null}
                {onDeleteChapter ? (
                  <Button
                    size="sm"
                    bgTransparency={100}
                    onClick={() => onDeleteChapter(chapter)}
                    {...deleteButtonProps}
                  >
                    {deleteText}
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        {onSave ? (
          <Button
            fullWidth
            isLoading={isSaving}
            disabled={disabled}
            onClick={onSave}
            {...saveButtonProps}
          >
            {saveText}
          </Button>
        ) : null}
      </section>
    );
  }
);

NovelEditor.displayName = "NovelEditor";

export default NovelEditor;
