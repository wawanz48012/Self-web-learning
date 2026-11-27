import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Input from "../../atom/input/Input.jsx";
import EmptyState from "../emptystate/EmptyState.jsx";
import "./MessageInbox.css";

const MessageInbox = forwardRef(
  (
    {
      title = "Inbox",
      messages = [],
      onReply,
      replyPlaceholder = "Tulis balasan...",
      replyText = "Kirim Balasan",
      isReplying = false,
      emptyTitle = "Inbox kosong",
      emptyDescription = "",
      bgColor = "",
      openBorderColor = "",
      radius = 12,
      titleProps = {},
      nameProps = {},
      timeProps = {},
      previewProps = {},
      bodyProps = {},
      replyInputProps = {},
      replyButtonProps = {},
      dividerProps = {},
      emptyProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [openIndex, setOpenIndex] = useState(-1);
    const [replyValue, setReplyValue] = useState("");

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));

    const inboxStyle = {
      "--messageinbox-gap": `${clampedGap}px`,
      "--messageinbox-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--messageinbox-bg-color": bgColor } : {}),
      ...(openBorderColor
        ? { "--messageinbox-open-border-color": openBorderColor }
        : {}),
      ...style,
    };

    const combinedClasses = ["messageinbox", className].filter(Boolean).join(" ");

    const hasMessages = Array.isArray(messages) && messages.length > 0;

    const handleToggle = (index) => {
      setOpenIndex(openIndex === index ? -1 : index);
      setReplyValue("");
    };

    const handleReply = (message) => {
      if (onReply) {
        onReply(message, replyValue);
      }
    };

    return (
      <section ref={ref} className={combinedClasses} style={inboxStyle} {...props}>
        <Text as="h3" size="lg" bold {...titleProps}>
          {title}
        </Text>
        {hasMessages ? (
          <div className="messageinbox__list">
            {messages.map((message, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className={
                    isOpen
                      ? "messageinbox__item messageinbox__item--open"
                      : "messageinbox__item"
                  }
                >
                  <button
                    type="button"
                    className="messageinbox__head"
                    onClick={() => handleToggle(index)}
                  >
                    <PhotoPlace
                      src={message.avatarSrc}
                      alt={message.name || ""}
                      shape="circle"
                      diameter={36}
                    />
                    <span className="messageinbox__head-body">
                      <span className="messageinbox__head-top">
                        <Text as="span" bold {...nameProps}>
                          {message.name}
                        </Text>
                        {message.timeText ? (
                          <Text as="span" size="sm" {...timeProps}>
                            {message.timeText}
                          </Text>
                        ) : null}
                      </span>
                      {!isOpen ? (
                        <Text as="span" size="sm" {...previewProps}>
                          {message.previewText || message.bodyText}
                        </Text>
                      ) : null}
                    </span>
                  </button>
                  {isOpen ? (
                    <div className="messageinbox__open">
                      <Divider thickness={1} {...dividerProps} />
                      <Text as="p" {...bodyProps}>
                        {message.bodyText}
                      </Text>
                      {onReply ? (
                        <>
                          <Input
                            multiline
                            rows={2}
                            autoResize
                            fullWidth
                            value={replyValue}
                            onChange={(event) =>
                              setReplyValue(event.target.value)
                            }
                            placeholder={replyPlaceholder}
                            {...replyInputProps}
                          />
                          <Button
                            fullWidth
                            isLoading={isReplying}
                            onClick={() => handleReply(message)}
                            {...replyButtonProps}
                          >
                            {replyText}
                          </Button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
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

MessageInbox.displayName = "MessageInbox";

export default MessageInbox;
