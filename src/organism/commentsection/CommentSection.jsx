import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Button from "../../atom/button/Button.jsx";
import CommentForm from "../../molecule/commentform/CommentForm.jsx";
import CommentItem from "../../molecule/commentitem/CommentItem.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import "./CommentSection.css";

const CommentSection = forwardRef(
  (
    {
      title = "Komentar",
      countText = "",
      comments = [],
      isLoggedIn = false,
      isMuted = false,
      mutedText = "Akun kamu sedang dimute",
      formValue = "",
      onFormChange,
      onSubmitComment,
      onReply,
      onMenuAction,
      guestText = "Login buat ikut komentar",
      guestButtonText = "Login",
      onGuestLogin,
      emptyText = "Belum ada komentar",
      isLoading = false,
      formProps = {},
      itemProps = {},
      titleProps = {},
      countProps = {},
      guestTextProps = {},
      guestButtonProps = {},
      emptyProps = {},
      dividerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const sectionStyle = {
      "--commentsection-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["commentsection", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={sectionStyle} {...props}>
        <div className="commentsection__head">
          <span className="commentsection__head-icon"><Icon name="message" size={20} color="#facc15" /></span>
          <Text as="h3" size="lg" bold={true} content={title} {...titleProps} />
          {countText ? <span className="commentsection__count">{countText}</span> : null}
        </div>
        {isLoggedIn && isMuted ? (
          <div className="commentsection__guest">
            <Text as="span" size="md" content={mutedText} {...guestTextProps} />
          </div>
        ) : isLoggedIn ? (
          <CommentForm value={formValue} onChange={onFormChange} onSubmit={onSubmitComment} isLoading={isLoading} {...formProps} />
        ) : (
          <div className="commentsection__guest">
            <span className="commentsection__guest-icon"><Icon name="message" size={30} color="#facc15" /></span>
            <Text as="span" size="lg" bold={true} content="Ikut diskusi" {...guestTextProps} />
            <Text as="span" size="md" content="Login buat komentar dan ngobrol bareng pembaca lain." {...guestTextProps} />
            <Button onClick={onGuestLogin} {...guestButtonProps}>
              {guestButtonText} buat Komentar
            </Button>
          </div>
        )}
        {comments.length > 0 ? (
          <div className="commentsection__list">
            {comments.map((comment, index) => (
              <CommentItem
                key={index}
                avatarSrc={comment.avatarSrc}
                authorName={comment.authorName}
                roleText={comment.roleText}
                timeText={comment.timeText}
                commentText={comment.commentText}
                segments={comment.segments}
                isPinned={comment.isPinned}
                menuItems={comment.menuItems}
                onReply={onReply ? () => onReply(comment) : undefined}
                onMenuAction={onMenuAction ? (value) => onMenuAction(comment, value) : undefined}
                {...itemProps}
              />
            ))}
          </div>
        ) : (
          <div className="commentsection__empty">
            <Icon name="message" size={24} color="#6b7280" />
            <Text as="span" size="md" content={`${emptyText}. Jadilah yang pertama!`} {...emptyProps} />
          </div>
        )}
      </section>
    );
  }
);

CommentSection.displayName = "CommentSection";

export default CommentSection;
