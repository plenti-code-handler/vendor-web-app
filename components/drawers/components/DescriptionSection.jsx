import React, { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import InfoIcon from "../../common/InfoIcon";

const MAX_DESCRIPTION_LENGTH = 255;
const MOBILE_FONT_SIZE = "16px";
const MENU_PORTAL_Z_INDEX = 10000000;

function isIOSDevice() {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "44px",
    backgroundColor: state.isFocused ? "#ffffff" : "#fafafa",
    borderColor: state.isFocused ? "#5F22D9" : "#e4e4e7",
    borderRadius: "0.625rem",
    boxShadow: state.isFocused
      ? "0 0 0 3px rgba(95, 34, 217, 0.12)"
      : "0 1px 2px rgba(0, 0, 0, 0.03)",
    transition: "all 150ms ease",
    WebkitTapHighlightColor: "transparent",
    touchAction: "manipulation",
    "&:hover": {
      borderColor: state.isFocused ? "#5F22D9" : "#d4d4d8",
      backgroundColor: "#ffffff",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "6px 12px",
  }),
  option: (base, state) => ({
    ...base,
    minHeight: "40px",
    padding: "10px 14px",
    fontSize: MOBILE_FONT_SIZE,
    lineHeight: "1.35",
    whiteSpace: "normal",
    wordBreak: "break-word",
    borderRadius: "0.375rem",
    margin: "2px 0",
    backgroundColor: state.isSelected
      ? "#5F22D9"
      : state.isFocused
        ? "#f5f3ff"
        : "transparent",
    color: state.isSelected ? "#ffffff" : "#18181b",
    cursor: "pointer",
    transition: "background-color 120ms ease",
    WebkitTapHighlightColor: "transparent",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#a1a1aa",
    fontSize: MOBILE_FONT_SIZE,
  }),
  input: (base) => ({
    ...base,
    fontSize: MOBILE_FONT_SIZE,
    color: "#18181b",
    margin: 0,
    padding: 0,
  }),
  singleValue: (base) => ({
    ...base,
    fontSize: MOBILE_FONT_SIZE,
    color: "#18181b",
    whiteSpace: "normal",
    wordBreak: "break-word",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.75rem",
    border: "1px solid #e4e4e7",
    padding: "4px",
    overflow: "hidden",
    boxShadow:
      "0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 4px 10px -6px rgba(0, 0, 0, 0.04)",
    zIndex: 50,
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: MENU_PORTAL_Z_INDEX,
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: "min(240px, 40vh)",
    padding: "2px",
    WebkitOverflowScrolling: "touch",
  }),
  indicatorSeparator: () => ({
    display: "none",
  }),
  clearIndicator: (base) => ({
    ...base,
    padding: "6px",
    color: "#a1a1aa",
    cursor: "pointer",
    "&:hover": {
      color: "#52525b",
    },
  }),
  dropdownIndicator: (base) => ({
    ...base,
    padding: "6px 10px 6px 6px",
    color: "#a1a1aa",
    cursor: "pointer",
    "&:hover": {
      color: "#52525b",
    },
  }),
};

const DescriptionSection = ({
  description,
  setDescription,
  availableDescriptions,
  pricingId = "default",
}) => {
  const [menuPortalTarget, setMenuPortalTarget] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const allowCustomDescription = pricingId === "default" || pricingId == null;

  useEffect(() => {
    setMenuPortalTarget(document.body);
    setIsIOS(isIOSDevice());
  }, []);

  const options = useMemo(
    () => availableDescriptions.map((desc) => ({ value: desc, label: desc })),
    [availableDescriptions]
  );

  const value = description ? { value: description, label: description } : null;

  const handleChange = (option) => {
    setDescription(option?.value ?? "");
    setInputValue("");
  };

  const handleCreate = (val) => {
    setDescription(val.trim());
    setInputValue("");
  };

  const handleInputChange = (newValue, actionMeta) => {
    // Keep typed text when clicking outside or closing the menu
    if (
      actionMeta.action === "input-blur" ||
      actionMeta.action === "menu-close"
    ) {
      return;
    }
    setInputValue(newValue);
  };

  const activeLength = allowCustomDescription
    ? Math.max(description?.length || 0, inputValue.length)
    : description?.length || 0;

  const commonProps = {
    options,
    value,
    inputValue,
    onInputChange: handleInputChange,
    onChange: handleChange,
    styles: selectStyles,
    classNamePrefix: "description-select",
    placeholder: allowCustomDescription
      ? "Search, select, or type a description..."
      : "Search and select a description...",
    isClearable: true,
    isSearchable: true,
    blurInputOnSelect: true,
    closeMenuOnSelect: true,
    // iOS: inline absolute menu avoids fixed+portal jump when keyboard opens.
    // Android/desktop: portal to body so menu isn't clipped by the drawer.
    menuPortalTarget: isIOS ? null : menuPortalTarget,
    menuPosition: isIOS ? "absolute" : "fixed",
    menuShouldScrollIntoView: !isIOS,
    menuShouldBlockScroll: !isIOS,
    menuPlacement: "auto",
    maxMenuHeight: 240,
    inputProps: {
      autoComplete: "off",
      autoCorrect: "off",
      spellCheck: "false",
      enterKeyHint: allowCustomDescription ? "done" : "search",
    },
    noOptionsMessage: ({ inputValue: currentInput }) =>
      allowCustomDescription && currentInput.trim()
        ? "Tap Add below or press Done on keyboard"
        : "No matching descriptions",
    "aria-label": "Item description",
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-medium text-zinc-900 tracking-tight">
            Item Description
          </h3>
          <InfoIcon content="Describe your item to attract customers" />
        </div>
        {allowCustomDescription && activeLength > 0 && (
          <span
            className={`text-xs tabular-nums ${
              activeLength > MAX_DESCRIPTION_LENGTH
                ? "text-red-500 font-medium"
                : "text-zinc-400"
            }`}
          >
            {activeLength}/{MAX_DESCRIPTION_LENGTH}
          </span>
        )}
      </div>

      {availableDescriptions.length === 0 && !allowCustomDescription ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-3">
          <p className="text-sm text-zinc-500">
            No descriptions available for this pricing. Add descriptions in
            Pricing Management first.
          </p>
        </div>
      ) : (
        <div className="relative z-20">
          {allowCustomDescription ? (
            <CreatableSelect
              {...commonProps}
              onCreateOption={handleCreate}
              formatCreateLabel={(val) => `Add "${val}"`}
              isValidNewOption={(val) => {
                const trimmed = val.trim();
                return (
                  trimmed.length > 0 &&
                  trimmed.length <= MAX_DESCRIPTION_LENGTH &&
                  !availableDescriptions.some(
                    (desc) => desc.toLowerCase() === trimmed.toLowerCase()
                  )
                );
              }}
            />
          ) : (
            <Select {...commonProps} />
          )}
          {description && (
            <p className="mt-2 text-xs text-zinc-500 leading-relaxed break-words">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DescriptionSection;
