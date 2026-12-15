import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
const FIELD_MIN_HEIGHT = 30;
const FIELD_MAX_HEIGHT = 140;

const DescriptionField = forwardRef(function DescriptionField({ type: _type, ...props }, ref) {
  return <textarea ref={ref} rows={1} {...props} />;
});

function resizeField(element) {
  if (!element) return;
  element.style.height = "auto";
  const next = Math.min(Math.max(element.scrollHeight, FIELD_MIN_HEIGHT), FIELD_MAX_HEIGHT);
  element.style.height = `${next}px`;
}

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
  const inputRef = useRef(null);
  const dirtyRef = useRef(false);
  const queryRef = useRef("");
  const [query, setQuery] = useState("");
  const [drafting, setDrafting] = useState(false);

  const descriptions = useMemo(
    () => (Array.isArray(availableDescriptions) ? availableDescriptions : []),
    [availableDescriptions]
  );

  const descriptionsRef = useRef(descriptions);
  const descriptionRef = useRef(description);
  const allowCustomRef = useRef(allowCustomDescription);
  descriptionsRef.current = descriptions;
  descriptionRef.current = description || "";
  allowCustomRef.current = allowCustomDescription;

  const trimmedQuery = query.trim();

  const filtered = useMemo(() => {
    if (!drafting) return descriptions;
    const needle = trimmedQuery.toLowerCase();
    if (!needle) return descriptions;
    return descriptions
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.toLowerCase().includes(needle))
      .sort((a, b) => {
        const rank = (item) => {
          const hay = item.toLowerCase();
          if (hay === needle) return 0;
          if (hay.startsWith(needle)) return 1;
          return 2;
        };
        const diff = rank(a.item) - rank(b.item);
        return diff === 0 ? a.index - b.index : diff;
      })
      .map(({ item }) => item);
  }, [descriptions, drafting, trimmedQuery]);

  const exactMatch = descriptions.find(
    (item) => item.toLowerCase() === trimmedQuery.toLowerCase()
  );
  const canCreate =
    allowCustomDescription &&
    drafting &&
    trimmedQuery.length > 0 &&
    trimmedQuery.length <= MAX_DESCRIPTION_LENGTH &&
    !exactMatch;

  const displayValue = useCallback((item) => item ?? "", []);

  useEffect(() => {
    resizeField(inputRef.current);
  }, [description, query, drafting]);

  const commitQuery = () => {
    if (!dirtyRef.current) return;
    const next = queryRef.current.trim().slice(0, MAX_DESCRIPTION_LENGTH);
    dirtyRef.current = false;
    queryRef.current = "";
    setQuery("");
    setDrafting(false);

    const show = (text) => {
      if (!inputRef.current || inputRef.current.value === text) return;
      inputRef.current.value = text;
      resizeField(inputRef.current);
    };

    if (!next) {
      setDescription("");
      show("");
      return;
    }

    const match = descriptionsRef.current.find(
      (item) => item.toLowerCase() === next.toLowerCase()
    );
    if (match) {
      setDescription(match);
      show(match);
      return;
    }
    if (allowCustomRef.current) {
      setDescription(next);
      show(next);
      return;
    }

    show(descriptionRef.current);
  };

  const handleInputChange = (event) => {
    const next = event.target.value.slice(0, MAX_DESCRIPTION_LENGTH);
    if (next !== event.target.value) {
      event.target.value = next;
    }
    queryRef.current = next;
    dirtyRef.current = true;
    setQuery(next);
    setDrafting(true);
  };

  const handleChange = (value) => {
    if (typeof value !== "string") return;
    dirtyRef.current = false;
    queryRef.current = "";
    setQuery("");
    setDrafting(false);
    setDescription(value.trim().slice(0, MAX_DESCRIPTION_LENGTH));
  };

  const clearDescription = () => {
    dirtyRef.current = false;
    queryRef.current = "";
    setQuery("");
    setDrafting(false);
    setDescription("");
    if (inputRef.current) {
      inputRef.current.value = "";
      resizeField(inputRef.current);
      inputRef.current.focus();
    }
  };

  const shownLength = (drafting ? query : description || "").length;
  const counterTone =
    shownLength >= MAX_DESCRIPTION_LENGTH
      ? "text-red-600"
      : shownLength >= MAX_DESCRIPTION_LENGTH - 25
        ? "text-amber-600"
        : "text-gray-400";

  const hasText = Boolean((drafting ? query : description || "").length);
  const usingSavedDescription =
    Boolean(description) &&
    descriptions.some((item) => item.toLowerCase() === description.trim().toLowerCase());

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
        : "New description kept for this item."
      : "Search the list, or type a new one. Tapping outside keeps what you typed.";

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">Item Description</h3>
        <InfoIcon content="Describe your item to attract customers" />
      </div>

      <Combobox
        value={description || null}
        onChange={handleChange}
        onClose={commitQuery}
      >
        <div className="rounded-xl shadow-sm transition focus-within:ring-2 focus-within:ring-primary/20">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white focus-within:border-primary">
          <div className="relative">
            <MagnifyingGlassIcon
              className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-gray-400"
              aria-hidden="true"
            />
            <ComboboxInput
              ref={inputRef}
              as={DescriptionField}
              displayValue={displayValue}
              defaultValue={description || ""}
              onChange={handleInputChange}
              onBlur={commitQuery}
              aria-label="Item description"
              placeholder={
                allowCustomDescription
                  ? "Search or type a new description"
                  : "Search descriptions"
              }
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={allowCustomDescription ? "done" : "search"}
              className={`block min-h-12 w-full resize-none bg-transparent py-3 pl-10 text-base leading-6 text-gray-900 placeholder:text-gray-400 focus:outline-none ${
                hasText ? "pr-24" : "pr-14"
              }`}
            />
            <div className="absolute bottom-1 right-1 top-1 flex items-start">
              {hasText && (
                <button
                  type="button"
                  aria-label="Clear description"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clearDescription}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              )}
              <ComboboxButton
                aria-label="Show descriptions"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 data-[open]:text-primary"
              >
                <ChevronUpDownIcon className="h-5 w-5" />
              </ComboboxButton>
            </div>
          </div>

          <ComboboxOptions className="max-h-60 overflow-y-auto overscroll-contain border-t border-gray-100 py-1">
            {canCreate && (
              <ComboboxOption
                value={trimmedQuery}
                className="flex cursor-pointer items-start gap-3 px-3 py-2.5 data-[focus]:bg-primary/10"
              >
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <PlusIcon className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                    Add description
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
                className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-gray-700 data-[focus]:bg-primary/10 data-[selected]:text-gray-900"
              >
                {({ selected }) => (
                  <>
                    <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center">
                      {selected ? (
                        <CheckIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 break-words text-base leading-6">
                      <HighlightedText text={item} query={drafting ? query : ""} />
                    </span>
                  </>
                )}
              </ComboboxOption>
            ))}

            {filtered.length === 0 && !canCreate && (
              <p className="px-4 py-6 text-center text-sm text-gray-500">
                {descriptions.length === 0
                  ? "No saved descriptions yet. Type one above, then tap outside to keep it."
                  : "No matching descriptions"}
              </p>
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
