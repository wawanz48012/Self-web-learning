import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./Pagination.css";

const buildPageList = (currentPage, totalPages, siblingCount) => {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;
  const pages = [1];
  if (showLeftEllipsis) {
    pages.push("left-ellipsis");
  }
  for (let page = leftSibling; page <= rightSibling; page += 1) {
    if (page !== 1 && page !== totalPages) {
      pages.push(page);
    }
  }
  if (showRightEllipsis) {
    pages.push("right-ellipsis");
  }
  pages.push(totalPages);
  return pages;
};

const Pagination = forwardRef(
  (
    {
      currentPage = 1,
      totalPages = 1,
      onPageChange,
      siblingCount = 1,
      prevIcon = null,
      nextIcon = null,
      prevText = "",
      nextText = "",
      disabled = false,
      buttonProps = {},
      activeButtonProps = {},
      ellipsisProps = {},
      gap = 6,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedTotal = Math.max(1, Number(totalPages) || 1);
    const clampedCurrent = Math.min(clampedTotal, Math.max(1, Number(currentPage) || 1));
    const clampedSibling = Math.min(3, Math.max(0, Number(siblingCount) || 0));
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));
    const pages = buildPageList(clampedCurrent, clampedTotal, clampedSibling);

    const paginationStyle = {
      "--pagination-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["pagination", className].filter(Boolean).join(" ");

    const goToPage = (page) => {
      if (onPageChange && page >= 1 && page <= clampedTotal && page !== clampedCurrent) {
        onPageChange(page);
      }
    };

    return (
      <nav ref={ref} className={combinedClasses} style={paginationStyle} {...props}>
        <Button
          size="sm"
          disabled={disabled || clampedCurrent === 1}
          leftIcon={prevIcon}
          onClick={() => goToPage(clampedCurrent - 1)}
          aria-label="Halaman sebelumnya"
          {...buttonProps}
        >
          {prevText || (prevIcon ? "" : "←")}
        </Button>
        {pages.map((page, index) =>
          typeof page === "string" ? (
            <Text key={index} as="span" size="md" content="…" {...ellipsisProps} />
          ) : (
            <Button
              key={index}
              size="sm"
              disabled={disabled}
              onClick={() => goToPage(page)}
              {...buttonProps}
              {...(page === clampedCurrent ? activeButtonProps : {})}
            >
              {String(page)}
            </Button>
          )
        )}
        <Button
          size="sm"
          disabled={disabled || clampedCurrent === clampedTotal}
          rightIcon={nextIcon}
          onClick={() => goToPage(clampedCurrent + 1)}
          aria-label="Halaman berikutnya"
          {...buttonProps}
        >
          {nextText || (nextIcon ? "" : "→")}
        </Button>
      </nav>
    );
  }
);

Pagination.displayName = "Pagination";

export default Pagination;
