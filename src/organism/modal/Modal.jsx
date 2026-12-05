import React, { forwardRef, useEffect, useRef } from "react";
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
    const dialogRef = useRef(null);
    const returnFocusRef = useRef(null);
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

    const setDialogRef = (node) => {
      dialogRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        ref.current = node;
      }
    };

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) {
        return undefined;
      }
      if (isOpen) {
        returnFocusRef.current = document.activeElement;
        if (!dialog.open) {
          dialog.showModal();
        }
        const focusTarget = dialog.querySelector("[autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusTarget && typeof focusTarget.focus === "function") {
          focusTarget.focus();
        }
        return () => {
          if (dialog.open) {
            dialog.close();
          }
          const returnTarget = returnFocusRef.current;
          if (returnTarget && typeof returnTarget.focus === "function") {
            returnTarget.focus();
          }
        };
      }
      if (dialog.open) {
        dialog.close();
      }
      return undefined;
    }, [isOpen]);

    if (!isOpen) {
      return null;
    }

    const handleClose = () => {
      if (onClose) {
        onClose();
      }
    };

    const handleDialogClick = (event) => {
      if (closeOnBackdrop && event.target === dialogRef.current) {
        handleClose();
      }
    };

    return (
      <dialog ref={setDialogRef} className={combinedClasses} style={modalStyle} onClose={handleClose} onClick={handleDialogClick} {...props}>
        <div className="modal__card">
          {title || showClose ? (
            <div className="modal__head">
              <Text as="h3" size="lg" bold={true} content={title} {...titleProps} />
              {showClose ? (
                <Button shape="circle" size="sm" leftIcon={closeIcon} onClick={handleClose} aria-label="Tutup" {...closeProps}>
                  {closeIcon ? "" : "×"}
                </Button>
              ) : null}
            </div>
          ) : null}
          <div className="modal__body">{children}</div>
        </div>
      </dialog>
    );
  }
);

Modal.displayName = "Modal";

export default Modal;
