import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./Modal.css";

const Modal = forwardRef(
  (
    {
      isOpen = false,
      onClose,
      title = "",
      showClose = true,
      closeIcon = null,
      closeOnBackdrop = true,
      children,
      bgColor = "",
      backdropColor = "",
      radius = 14,
      titleProps = {},
      closeProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    if (!isOpen) {
      return null;
    }

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(64, Math.max(0, Number(radius) || 0));

    const modalStyle = {
      "--modal-gap": `${clampedGap}px`,
      "--modal-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--modal-bg-color": bgColor } : {}),
      ...(backdropColor ? { "--modal-backdrop-color": backdropColor } : {}),
      ...style,
    };

    const combinedClasses = ["modal", className].filter(Boolean).join(" ");

    const handleBackdrop = () => {
      if (closeOnBackdrop && onClose) {
        onClose();
      }
    };

    const stopBackdrop = (event) => {
      event.stopPropagation();
    };

    return (
      <div ref={ref} className={combinedClasses} style={modalStyle} onClick={handleBackdrop} {...props}>
        <div className="modal__card" onClick={stopBackdrop}>
          {title || showClose ? (
            <div className="modal__head">
              <Text as="h3" size="lg" bold={true} content={title} {...titleProps} />
              {showClose ? (
                <Button shape="circle" size="sm" leftIcon={closeIcon} onClick={onClose} aria-label="Tutup" {...closeProps}>
                  {closeIcon ? "" : "×"}
                </Button>
              ) : null}
            </div>
          ) : null}
          <div className="modal__body">{children}</div>
        </div>
      </div>
    );
  }
);

Modal.displayName = "Modal";

export default Modal;
