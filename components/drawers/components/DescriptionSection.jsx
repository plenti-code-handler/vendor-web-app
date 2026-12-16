import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { CheckIcon, ChevronUpDownIcon, PlusIcon } from "@heroicons/react/20/solid";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import InfoIcon from "../../common/InfoIcon";

const MAX_DESCRIPTION_LENGTH = 255;
const MAX_VISIBLE_OPTIONS = 20;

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
  const listId = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const frameRef = useRef(0);
  const dirtyRef = useRef(false);
  const queryRef = useRef("");
  const composingRef = useRef(false);
  const descriptionRef = useRef(description || "");
  const descriptionsRef = useRef([]);
  const allowCustomRef = useRef(allowCustomDescription);
  const [liveQuery, setLiveQuery] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [open, setOpen] = useState(false);

  const descriptions = useMemo(
    () => (Array.isArray(availableDescriptions) ? availableDescriptions : []),
    [availableDescriptions]
  );
  descriptionsRef.current = descriptions;
  descriptionRef.current = description || "";
  allowCustomRef.current = allowCustomDescription;

  useEffect(() => {
    if (dirtyRef.current || !inputRef.current) return;
    const next = description || "";
    if (inputRef.current.value !== next) inputRef.current.value = next;
  }, [description]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const trimmedQuery = liveQuery.trim();
  const filtered = useMemo(() => {
    const needle = drafting ? trimmedQuery.toLowerCase() : "";
    const source = needle
      ? descriptions.filter((item) => item.toLowerCase().includes(needle))
      : descriptions;
    return source.slice(0, MAX_VISIBLE_OPTIONS);
  }, [descriptions, drafting, trimmedQuery]);

  const exactMatch = descriptions.some(
    (item) => item.toLowerCase() === trimmedQuery.toLowerCase()
  );
  const canCreate =
    allowCustomDescription &&
    drafting &&
    trimmedQuery.length > 0 &&
    trimmedQuery.length <= MAX_DESCRIPTION_LENGTH &&
    !exactMatch;

  const publishQuery = () => {
    setLiveQuery(queryRef.current);
    setDrafting(true);
    setOpen(true);
  };

  const scheduleQuery = (next) => {
    queryRef.current = next;
    dirtyRef.current = true;
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      publishQuery();
    });
  };

  const writeInput = (text) => {
    if (inputRef.current) inputRef.current.value = text;
  };

  const commit = (raw) => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    const next = String(raw ?? "").trim().slice(0, MAX_DESCRIPTION_LENGTH);
    dirtyRef.current = false;
    queryRef.current = "";
    setLiveQuery("");
    setDrafting(false);
    setOpen(false);

    if (!next) {
      writeInput("");
      setDescription("");
      return;
    }

    const match = descriptionsRef.current.find(
      (item) => item.toLowerCase() === next.toLowerCase()
    );
    if (match) {
      writeInput(match);
      setDescription(match);
      return;
    }
    if (allowCustomRef.current) {
      writeInput(next);
      setDescription(next);
      return;
    }
    writeInput(descriptionRef.current);
  };

  const selectDescription = (text) => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    dirtyRef.current = false;
    queryRef.current = "";
    setLiveQuery("");
    setDrafting(false);
    setOpen(false);
    writeInput(text);
    setDescription(text);
  };

  const handleBlur = (event) => {
    if (composingRef.current) return;
    const nextFocus = event.relatedTarget;
    if (nextFocus && rootRef.current?.contains(nextFocus)) return;

    window.setTimeout(() => {
      if (!rootRef.current?.isConnected) return;
      if (rootRef.current.contains(document.activeElement)) return;
      setOpen(false);
      if (!dirtyRef.current) return;
      commit(queryRef.current);
    }, 150);
  };

  const clearDescription = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    dirtyRef.current = false;
    queryRef.current = "";
    setLiveQuery("");
    setDrafting(false);
    writeInput("");
    setDescription("");
    setOpen(true);
    inputRef.current?.focus();
  };

  const shownValue = drafting ? liveQuery : description || "";
  const shownLength = shownValue.length;
  const counterTone =
    shownLength >= MAX_DESCRIPTION_LENGTH
      ? "text-red-600"
      : shownLength >= MAX_DESCRIPTION_LENGTH - 25
        ? "text-amber-600"
        : "text-gray-400";
  const hasText = shownLength > 0;
  const usingSavedDescription =
    Boolean(description) &&
    !drafting &&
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

  const showList = open && (canCreate || filtered.length > 0 || descriptions.length === 0);

  return (
    <div className="mb-8" ref={rootRef} onBlur={handleBlur}>
      <div className="mb-4 flex items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">Item Description</h3>
        <InfoIcon content="Describe your item to attract customers" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <div className="relative">
          <MagnifyingGlassIcon
            className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-gray-400"
            aria-hidden="true"
          />
          <textarea
            ref={inputRef}
            defaultValue={description || ""}
            onChange={(event) => scheduleQuery(event.target.value)}
            onFocus={() => setOpen(true)}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={(event) => {
              composingRef.current = false;
              scheduleQuery(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (composingRef.current) return;
                commit(event.currentTarget.value);
              } else if (event.key === "Escape") {
                setOpen(false);
              }
            }}
            rows={2}
            maxLength={MAX_DESCRIPTION_LENGTH}
            enterKeyHint={allowCustomDescription ? "done" : "search"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Item description"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            placeholder={
              allowCustomDescription
                ? "Search or type a new description"
                : "Search descriptions"
            }
            className={`block max-h-36 min-h-12 w-full resize-none overflow-y-auto bg-transparent py-3 pl-10 text-[16px] leading-6 text-gray-900 outline-none placeholder:text-gray-400 ${
              hasText ? "pr-24" : "pr-14"
            }`}
          />
          <div className="absolute bottom-1 right-1 top-1 flex items-start">
            {hasText && (
              <button
                type="button"
                aria-label="Clear description"
                onPointerDown={(event) => {
                  event.preventDefault();
                  clearDescription();
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              aria-label="Show descriptions"
              aria-expanded={open}
              onPointerDown={(event) => {
                event.preventDefault();
                setOpen((current) => !current);
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 ${
                open ? "text-primary" : ""
              }`}
            >
              <ChevronUpDownIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {showList && (
          <ul
            id={listId}
            role="listbox"
            className="max-h-40 overflow-y-auto overscroll-contain border-t border-gray-100 py-1"
          >
            {canCreate && (
              <li>
                <button
                  type="button"
                  onPointerDown={(event) => {
                    event.preventDefault();
                    selectDescription(trimmedQuery);
                  }}
                  className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-primary/10"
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
                </button>
              </li>
            )}

            {filtered.map((item, index) => {
              const selected =
                !drafting &&
                Boolean(description) &&
                item.toLowerCase() === description.trim().toLowerCase();
              return (
                <li key={`${item}-${index}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onPointerDown={(event) => {
                      event.preventDefault();
                      selectDescription(item);
                    }}
                    className="flex w-full items-start gap-3 px-3 py-2.5 text-left text-gray-700 hover:bg-primary/10"
                  >
                    <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center">
                      {selected ? (
                        <CheckIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 break-words text-base leading-6">
                      <HighlightedText text={item} query={drafting ? liveQuery : ""} />
                    </span>
                  </button>
                </li>
              );
            })}

            {filtered.length === 0 && !canCreate && (
              <li className="px-4 py-6 text-center text-sm text-gray-500">
                {descriptions.length === 0
                  ? "No saved descriptions yet. Type one above, then tap outside to keep it."
                  : "No matching descriptions"}
              </li>
            )}
          </ul>
        )}
      </div>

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
