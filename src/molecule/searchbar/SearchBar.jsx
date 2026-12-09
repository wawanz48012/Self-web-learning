import React, { forwardRef } from "react";
import Input from "../../atom/input/Input.jsx";
import Button from "../../atom/button/Button.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import "./SearchBar.css";

const SearchBar = forwardRef(
  (
    {
      value = "",
      onChange,
      onSearch,
      onClear,
      placeholder = "",
      disabled = false,
      isLoading = false,
      searchIcon = null,
      clearIcon = null,
      buttonText = "",
      inputProps = {},
      buttonProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));
    const hasValue = value !== undefined && value !== null && String(value).length > 0;

    const searchBarStyle = {
      "--searchbar-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["searchbar", className].filter(Boolean).join(" ");

    const handleKeyDown = (event) => {
      if (event.key === "Enter" && onSearch) {
        onSearch(value);
      }
    };

    const handleSearch = () => {
      if (onSearch) {
        onSearch(value);
      }
    };

    const handleClear = () => {
      if (onClear) {
        onClear();
      } else if (onChange) {
        onChange({ target: { value: "" } });
      }
    };

    return (
      <div ref={ref} className={combinedClasses} style={searchBarStyle} {...props}>
        <div className="searchbar__input">
          <Input
            multiline={false}
            type="text"
            placeholder={placeholder}
            disabled={disabled}
            value={value}
            onChange={onChange}
            onKeyDown={handleKeyDown}
            fullWidth={true}
            {...inputProps}
          />
        </div>
        {hasValue ? (
          <Button
            shape="circle"
            disabled={disabled}
            onClick={handleClear}
            leftIcon={clearIcon || <Icon name="x" size={16} />}
            aria-label="Hapus kata kunci"
          >
            {null}
          </Button>
        ) : null}
        <Button
          disabled={disabled}
          isLoading={isLoading}
          onClick={handleSearch}
          leftIcon={searchIcon || <Icon name="search" size={18} />}
          {...buttonProps}
        >
          {buttonText || null}
        </Button>
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
