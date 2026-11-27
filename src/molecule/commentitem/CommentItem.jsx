import React, { forwardRef } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import "./CommentItem.css";

const CommentItem = forwardRef(
  (
    {
      avatarSrc = "",
      authorName = "",
      roleText = "",
      timeText = "",
      commentText = "",
      segments = [],
      onReply,
      replyText = "Balas",
      photoProps = {},
      nameProps = {},
      badgeProps = {},
      timeProps = {},
      commentProps = {},
      buttonProps = {},
      gap = 10,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));

    const commentStyle = {
      "--commentitem-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["commentitem", className].filter(Boolean).join(" ");

    return (
      <article ref={ref} className={combinedClasses} style={commentStyle} {...props}>
        <PhotoPlace src={avatarSrc} alt={authorName} shape="circle" diameter={40} {...photoProps} />
        <div className="commentitem__body">
          <div className="commentitem__meta">
            <Text as="span" size="sm" bold={true} content={authorName} {...nameProps} />
            {roleText ? (
              <Badge size="sm" {...badgeProps}>
                {roleText}
              </Badge>
            ) : null}
            {timeText ? <Text as="span" size="sm" content={timeText} {...timeProps} /> : null}
          </div>
          <Text as="p" size="md" content={commentText} segments={segments} {...commentProps} />
          {onReply ? (
            <div className="commentitem__actions">
              <Button size="sm" onClick={onReply} {...buttonProps}>
                {replyText}
              </Button>
            </div>
          ) : null}
        </div>
      </article>
    );
  }
);

CommentItem.displayName = "CommentItem";

export default CommentItem;
