/* The same menu as BoardCardMenu's, opening under the header's button. */
export const MENU = `absolute right-0 top-full z-30 mt-1 w-72 animate-fade-in rounded-control bg-elevated p-1
  shadow-popover ring-[0.5px] ring-separator`

/* `enabled:hover`: a locked action gets no background on hover, so it doesn't look pressable. */
export const ITEM = `flex min-h-11 w-full items-center gap-2.5 rounded-control-inner px-2.5 text-left
  text-subheadline transition-colors duration-fast enabled:hover:bg-fill-tertiary
  focus-visible:bg-fill-tertiary focus-visible:outline-none disabled:cursor-not-allowed lg:min-h-8`

export const REASON = 'pl-9 pr-2.5 pb-1.5 text-footnote text-label-secondary'
