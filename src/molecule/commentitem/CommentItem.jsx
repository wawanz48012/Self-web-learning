import React, { forwardRef, useState } from "react";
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
      menuItems = [],
      onMenuAction,
      menuIcon = null,
      isPinned = false,
      pinnedText = "Disematkan",
      photoProps = {},
      nameProps = {},
      badgeProps = {},
      timeProps = {},
      commentProps = {},
      buttonProps = {},
      menuButtonProps = {},
      menuItemProps = {},
      pinnedProps = {},
      gap = 10,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));

    const commentStyle = {
      "--commentitem-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["commentitem", className].filter(Boolean).join(" ");

    const toggleMenu = () => {
      setIsMenuOpen((previous) => !previous);
    };

    const handleMenuAction = (item) => {
      setIsMenuOpen(false);
      if (onMenuAction) {
        onMenuAction(item.value);
      }
    };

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
            {isPinned ? (
              <Badge size="sm" {...pinnedProps}>
                {pinnedText}
              </Badge>
            ) : null}
            {timeText ? <Text as="span" size="sm" content={timeText} {...timeProps} /> : null}
            {menuItems.length > 0 ? (
              <div className="commentitem__menu">
                <Button
                  shape="circle"
                  size="sm"
                  leftIcon={menuIcon}
                  onClick={toggleMenu}
                  aria-label="Menu komentar"
                  {...menuButtonProps}
                >
                  {menuIcon ? "" : "⋮"}
                </Button>
                {isMenuOpen ? (
                  <div className="commentitem__menu-panel">
                    {menuItems.map((item, index) => (
                      <Button
                        key={index}
                        size="sm"
                        bgTransparency={100}
                        onClick={() => handleMenuAction(item)}
                        {...menuItemProps}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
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
