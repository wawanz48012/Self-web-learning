import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import ProductBar from "../../molecule/productbar/ProductBar.jsx";
import EmptyState from "../emptystate/EmptyState.jsx";
import LoadingState from "../loadingstate/LoadingState.jsx";
import "./ProductList.css";

const ProductList = forwardRef(
  (
    {
      title = "",
      products = [],
      isLoading = false,
      loadingCount = 3,
      pagination = null,
      onProductClick,
      emptyTitle = "Belum ada produk",
      emptyDescription = "",
      titleProps = {},
      productProps = {},
      emptyProps = {},
      loadingProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const listStyle = {
      "--productlist-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["productlist", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={listStyle} {...props}>
        {title ? <Text as="h2" size="lg" bold={true} content={title} {...titleProps} /> : null}
        {isLoading ? (
          <LoadingState variant="list" count={loadingCount} {...loadingProps} />
        ) : products.length > 0 ? (
          <div className="productlist__list">
            {products.map((product, index) => (
              <ProductBar
                key={index}
                photoSrc={product.photoSrc}
                name={product.name}
                material={product.material}
                length={product.length}
                width={product.width}
                height={product.height}
                stockText={product.stockText}
                priceText={product.priceText}
                outOfStock={product.outOfStock}
                onClick={onProductClick ? () => onProductClick(product) : undefined}
                {...productProps}
                photoProps={{ ...(productProps.photoProps || {}), ...(index === 0 ? { loading: "eager", fetchPriority: "high" } : {}) }}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} {...emptyProps} />
        )}
        {pagination}
      </section>
    );
  }
);

ProductList.displayName = "ProductList";

export default ProductList;
