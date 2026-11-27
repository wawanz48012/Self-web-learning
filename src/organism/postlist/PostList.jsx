import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import EmptyState from "../emptystate/EmptyState.jsx";
import "./PostList.css";

const PostList = forwardRef(
  (
    {
      posts = [],
      onAdd,
      addText = "Tambah",
      addIcon = null,
      onEdit,
      editText = "Edit",
      onDelete,
      deleteText = "Hapus",
      emptyTitle = "Belum ada post",
      emptyDescription = "",
      photoProps = {},
      titleProps = {},
      infoProps = {},
      addButtonProps = {},
      editButtonProps = {},
      deleteButtonProps = {},
      emptyProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const listStyle = {
      "--postlist-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["postlist", className].filter(Boolean).join(" ");

    const hasPosts = Array.isArray(posts) && posts.length > 0;

    return (
      <section ref={ref} className={combinedClasses} style={listStyle} {...props}>
        {onAdd ? (
          <Button
            fullWidth
            leftIcon={addIcon}
            onClick={onAdd}
            {...addButtonProps}
          >
            {addText}
          </Button>
        ) : null}
        {hasPosts ? (
          <div className="postlist__items">
            {posts.map((post, index) => (
              <div key={index} className="postlist__item">
                <div className="postlist__photo">
                  <PhotoPlace
                    src={post.photoSrc}
                    alt={post.title || ""}
                    shape="rectangle"
                    ratio="1x1"
                    {...photoProps}
                  />
                </div>
                <div className="postlist__body">
                  <Text as="span" bold {...titleProps}>
                    {post.title}
                  </Text>
                  {post.infoText ? (
                    <Text as="span" size="sm" {...infoProps}>
                      {post.infoText}
                    </Text>
                  ) : null}
                </div>
                <div className="postlist__actions">
                  {onEdit ? (
                    <Button
                      size="sm"
                      bgTransparency={100}
                      onClick={() => onEdit(post)}
                      {...editButtonProps}
                    >
                      {editText}
                    </Button>
                  ) : null}
                  {onDelete ? (
                    <Button
                      size="sm"
                      bgTransparency={100}
                      onClick={() => onDelete(post)}
                      {...deleteButtonProps}
                    >
                      {deleteText}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            {...emptyProps}
          />
        )}
      </section>
    );
  }
);

PostList.displayName = "PostList";

export default PostList;
