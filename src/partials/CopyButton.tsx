type ICopyButtonProps = {
  /** The text put on the clipboard. */
  text: string;
  label: string;
  /** Shown briefly after a successful copy. */
  copiedLabel?: string;
  /** Tooltip explaining what gets copied. */
  hint?: string;
};

/**
 * A small button that copies `text` to the clipboard. It renders as plain
 * HTML; the click handler for every `[data-copy]` element is in Base.astro.
 */
const CopyButton = (props: ICopyButtonProps) => (
  <button
    type="button"
    data-copy={props.text}
    data-copy-label={props.label}
    data-copy-done={props.copiedLabel ?? 'Copied'}
    title={props.hint}
    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-storm-700 px-3 py-1 text-xs font-semibold text-mist transition-colors hover:border-bolt hover:text-bolt data-[copied]:border-bolt data-[copied]:text-bolt print:hidden"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="h-3 w-3 fill-current"
    >
      <path d="M9.5 0 2 9h4.5l-1 7L13 7H8.5l1-7Z" />
    </svg>
    <span data-copy-text aria-live="polite">
      {props.label}
    </span>
  </button>
);

export { CopyButton };
