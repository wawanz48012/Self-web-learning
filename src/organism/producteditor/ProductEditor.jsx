import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import "./ProductEditor.css";

const ProductEditor = forwardRef(
  (
    {
      name = "",
      onNameChange,
      length = "",
      onLengthChange,
      width = "",
      onWidthChange,
      height = "",
      onHeightChange,
      priceText = "",
      onPriceChange,
      stockText = "",
      onStockChange,
      material = "",
      onMaterialChange,
      description = "",
      onDescriptionChange,
      photos = [],
      onAddPhoto,
      onRemovePhoto,
      onBack,
      backText = "← Kembali",
      backIcon = null,
      onSubmit,
      submitText = "Post",
      isSubmitting = false,
      disabled = false,
      backButtonProps = {},
      nameFieldProps = {},
      lengthFieldProps = {},
      widthFieldProps = {},
      heightFieldProps = {},
      priceFieldProps = {},
      stockFieldProps = {},
      materialFieldProps = {},
      descriptionFieldProps = {},
      photoLabelProps = {},
      photoProps = {},
      addPhotoButtonProps = {},
      submitButtonProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const editorStyle = {
      "--producteditor-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["producteditor", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={editorStyle} {...props}>
        {onBack ? (
          <div className="producteditor__top">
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
          label="Nama Produk"
          value={name}
          onChange={onNameChange}
          placeholder="Masukkan nama produk"
          disabled={disabled}
          {...nameFieldProps}
        />
        <div className="producteditor__row">
          <FormField
            label="Panjang (cm)"
            value={length}
            onChange={onLengthChange}
            placeholder="0"
            disabled={disabled}
            {...lengthFieldProps}
            inputProps={{
              type: "number",
              ...(lengthFieldProps.inputProps || {}),
            }}
          />
          <FormField
            label="Lebar (cm)"
            value={width}
            onChange={onWidthChange}
            placeholder="0"
            disabled={disabled}
            {...widthFieldProps}
            inputProps={{
              type: "number",
              ...(widthFieldProps.inputProps || {}),
            }}
          />
          <FormField
            label="Tinggi (cm)"
            value={height}
            onChange={onHeightChange}
            placeholder="0"
            disabled={disabled}
            {...heightFieldProps}
            inputProps={{
              type: "number",
              ...(heightFieldProps.inputProps || {}),
            }}
          />
        </div>
        <div className="producteditor__row">
          <FormField
            label="Harga"
            value={priceText}
            onChange={onPriceChange}
            placeholder="Rp0"
            disabled={disabled}
            {...priceFieldProps}
          />
          <FormField
            label="Stock"
            value={stockText}
            onChange={onStockChange}
            placeholder="Tersedia"
            disabled={disabled}
            {...stockFieldProps}
          />
        </div>
        <FormField
          label="Bahan Baku"
          value={material}
          onChange={onMaterialChange}
          placeholder="Masukkan bahan baku"
          disabled={disabled}
          {...materialFieldProps}
        />
        <FormField
          label="Deskripsi"
          value={description}
          onChange={onDescriptionChange}
          placeholder="Tulis deskripsi produk"
          disabled={disabled}
          {...descriptionFieldProps}
          inputProps={{
            multiline: true,
            rows: 4,
            autoResize: true,
            ...(descriptionFieldProps.inputProps || {}),
          }}
        />
        <div className="producteditor__photos">
          <Text as="span" bold size="sm" {...photoLabelProps}>
            Foto Produk
          </Text>
          <div className="producteditor__photo-row">
            {photos.map((photo, index) => (
              <div key={index} className="producteditor__photo">
                <PhotoPlace
                  src={photo}
                  alt={name || ""}
                  shape="rectangle"
                  ratio="1x1"
                  {...photoProps}
                />
                {onRemovePhoto ? (
                  <Button
                    size="sm"
                    shape="circle"
                    bgTransparency={100}
                    onClick={() => onRemovePhoto(index)}
                  >
                    ×
                  </Button>
                ) : null}
              </div>
            ))}
            {onAddPhoto ? (
              <Button
                shape="circle"
                size="lg"
                onClick={onAddPhoto}
                {...addPhotoButtonProps}
              >
                +
              </Button>
            ) : null}
          </div>
        </div>
        {onSubmit ? (
          <Button
            fullWidth
            isLoading={isSubmitting}
            disabled={disabled}
            onClick={onSubmit}
            {...submitButtonProps}
          >
            {submitText}
          </Button>
        ) : null}
      </section>
    );
  }
);

ProductEditor.displayName = "ProductEditor";

export default ProductEditor;
