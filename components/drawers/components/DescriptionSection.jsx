"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon, PlusIcon } from "@heroicons/react/20/solid";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import InfoIcon from "../../common/InfoIcon";

const MAX_DESCRIPTION_LENGTH = 255;

function HighlightedText({ text, query }) {
  const needle = query.trim();
  if (!needle) return text;
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="font-semibold text-gray-900">
        {text.slice(index, index + needle.length)}
      </span>
      {text.slice(index + needle.length)}
    </>
  );
}

const DescriptionSection = ({
  description,
  setDescription,
  availableDescriptions,
  pricingId = "default",
}) => {
  const allowCustomDescription = pricingId === "default" || pricingId == null;
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const dirtyRef = useRef(false);
  const queryRef = useRef("");
  const descriptionsRef = useRef([]);
  const allowCustomRef = useRef(allowCustomDescription);
  const descriptionRef = useRef(description || "");
  const [query, setQuery] = useState("");
  const [drafting, setDrafting] = useState(false);

  const descriptions = useMemo(
    () => (Array.isArray(availableDescriptions) ? availableDescriptions : []),
    [availableDescriptions]
  );

  descriptionsRef.current = descriptions;
  allowCustomRef.current = allowCustomDescription;
  descriptionRef.current = description || "";

  useEffect(() => {
    if (dirtyRef.current) return;
    queryRef.current = "";
    setQuery("");
    setDrafting(false);
  }, [description, pricingId]);

  const trimmedQuery = query.trim();
  const filtered = useMemo(() => {
    const needle = trimmedQuery.toLowerCase();
    if (!needle) return descriptions;
    return descriptions.filter((item) => item.toLowerCase().includes(needle));
  }, [descriptions, trimmedQuery]);

  const exactMatch = descriptions.some(
    (item) => item.toLowerCase() === trimmedQuery.toLowerCase()
  );
  const canCreate =
    allowCustomDescription &&
    trimmedQuery.length > 0 &&
    trimmedQuery.length <= MAX_DESCRIPTION_LENGTH &&
    !exactMatch;

  const shownLength = (drafting ? query : description || "").length;
  const counterTone =
    shownLength >= MAX_DESCRIPTION_LENGTH
      ? "text-red-600"
      : shownLength >= MAX_DESCRIPTION_LENGTH - 25
        ? "text-amber-600"
        : "text-gray-400";
  const hasText = drafting ? query.length > 0 : Boolean(description);
  const usingSavedDescription =
    Boolean(description) &&
    descriptions.some(
      (item) => item.toLowerCase() === description.trim().toLowerCase()
    );

  const resetQuery = () => {
    dirtyRef.current = false;
    queryRef.current = "";
    setQuery("");
    setDrafting(false);
  };

  const commitTypedValue = () => {
    if (!dirtyRef.current) {
      resetQuery();
      return;
    }

    const next = queryRef.current.trim().slice(0, MAX_DESCRIPTION_LENGTH);
    resetQuery();

    if (!next) {
      setDescription("");
      return;
    }

    const match = descriptionsRef.current.find(
      (item) => item.toLowerCase() === next.toLowerCase()
    );
    if (match) {
      setDescription(match);
      return;
    }
    if (allowCustomRef.current) {
      setDescription(next);
      return;
    }
    setDescription(descriptionRef.current);
  };

  const handleSelect = (value) => {
    resetQuery();
    setDescription(value ?? "");
  };

  const handleQueryChange = (event) => {
    const next = event.target.value.slice(0, MAX_DESCRIPTION_LENGTH);
    dirtyRef.current = true;
    queryRef.current = next;
    setQuery(next);
    setDrafting(true);
  };

  const clearDescription = (event) => {
    event.preventDefault();
    event.stopPropagation();
    resetQuery();
    setDescription("");
    inputRef.current?.focus();
  };

  const handleInputBlur = () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (rootRef.current?.contains(active)) return;
      if (active instanceof Element && active.closest('[role="listbox"]')) return;
      commitTypedValue();
    }, 150);
  };

  if (descriptions.length === 0 && !allowCustomDescription) {
    return (
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">Item Description</h3>
          <InfoIcon content="Describe your item to attract customers" />
        </div>
        <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5">
          <p className="text-sm leading-6 text-gray-600">
            No descriptions available for this pricing. Add descriptions in Pricing
            Management first.
          </p>
        </div>
      </div>
    );
  }

  const helper = !allowCustomDescription
    ? "Search and choose a description from this pricing."
    : description && !drafting
      ? usingSavedDescription
        ? "Using a saved description."
        : "Custom description for this item."
      : "Search saved descriptions, or type a new one.";

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">Item Description</h3>
        <InfoIcon content="Describe your item to attract customers" />
      </div>

      <Combobox
        immediate
        value={description || ""}
        onChange={handleSelect}
        onClose={commitTypedValue}
      >
        <div ref={rootRef}>
        <div className="relative">
          <div className="relative rounded-full border border-gray-200 bg-white shadow-sm transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <MagnifyingGlassIcon
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <ComboboxInput
              ref={inputRef}
              aria-label="Item description"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={MAX_DESCRIPTION_LENGTH}
              displayValue={(value) => value || ""}
              onChange={handleQueryChange}
              onBlur={handleInputBlur}
              placeholder={
                allowCustomDescription
                  ? "Search or type a description"
                  : "Search descriptions"
              }
              className={`w-full rounded-xl bg-transparent py-3 pl-10 text-[16px] leading-6 text-gray-900 outline-none placeholder:text-gray-400 ${
                hasText ? "pr-24" : "pr-12"
              }`}
            />
            <div className="absolute inset-y-0 right-1.5 flex items-center">
              {hasText && (
                <button
                  type="button"
                  aria-label="Clear description"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clearDescription}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
              <ComboboxButton
                aria-label="Show descriptions"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 data-[open]:text-primary"
              >
                <ChevronUpDownIcon className="h-5 w-5" />
              </ComboboxButton>
            </div>
          </div>

          <ComboboxOptions
            modal={false}
            anchor={{ to: "bottom start", gap: 6, padding: 12 }}
            className="z-[80] !max-h-72 w-[var(--input-width)] overflow-y-auto overscroll-contain scroll-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg outline-none [--anchor-padding:12px] touch-pan-y [-webkit-overflow-scrolling:touch] empty:invisible"
            onTouchMove={(event) => event.stopPropagation()}
          >
            {canCreate && (
              <ComboboxOption
                value={trimmedQuery}
                className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-left data-[focus]:bg-primary/10"
              >
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <PlusIcon className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                    Use this description
                  </span>
                  <span className="mt-0.5 block break-words text-sm leading-5 text-gray-900">
                    “{trimmedQuery}”
                  </span>
                </span>
              </ComboboxOption>
            )}

            {filtered.map((item, index) => (
              <ComboboxOption
                key={`${item}-${index}`}
                value={item}
                className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-left text-gray-700 data-[focus]:bg-gray-50 data-[selected]:text-gray-900"
              >
                {({ selected }) => (
                  <>
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center">
                      {selected ? (
                        <CheckIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 break-words text-[15px] leading-6">
                      <HighlightedText text={item} query={query} />
                    </span>
                  </>
                )}
              </ComboboxOption>
            ))}

            {filtered.length === 0 && !canCreate && (
              <div className="px-4 py-6 text-center text-sm text-gray-500">
                {descriptions.length === 0
                  ? "No saved descriptions yet. Type one above."
                  : "No matching descriptions"}
              </div>
            )}
          </ComboboxOptions>
        </div>
        </div>
      </Combobox>

      <div className="mt-2 flex items-start justify-between gap-3 px-0.5">
        <p className="text-xs leading-5 text-gray-500">{helper}</p>
        <p className={`flex-shrink-0 text-xs tabular-nums ${counterTone}`}>
          {shownLength}/{MAX_DESCRIPTION_LENGTH}
        </p>
      </div>
    </div>
  );
};

export default DescriptionSection;
