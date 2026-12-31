/**
 * Built-in texts of the components: button labels, screen-reader names, announcements, validation messages.
 * One object per language (en.ts, de.ts). TypeScript checks that every language has every text with the
 * right parameters. A component prop (e.g. `closeLabel`) always wins over these defaults.
 */
export interface Messages {
  common: {
    /** Screen readers only, after a link that opens a new tab. */
    newTab: string;
    close: string;
    cancel: string;
    back: string;
    more: string;
    done: string;
    search: string;
    showResults: string;
    loading: string;
    /** Screen readers only, after the value of a read-only field: “Germany, read only”. */
    readOnly: string;
    /** Screen readers only, with the button of a required field. */
    required: string;
    clear: string;
    clearAll: string;
    noResults: string;
    noResultsFor: (query: string) => string;
    /** Name of a chosen value list: “Assignee: selected”. */
    selected: (name: string) => string;
    /** Announcement after removing values: “Design removed”. */
    removed: (labels: string[]) => string;
    /** Combobox: row that creates a new value. */
    add: (text: string) => string;
    create: string;
    reset: string;
    /** Sheet footer: “3 selected”. */
    countSelected: (count: number) => string;
    /** Fallback name of chosen values without a text label. */
    selectedValues: string;
    /** Screen readers only, after the visible “+2” of a tag row: “2 more: Code, Research”. */
    moreValues: (labels: string[]) => string;
  };
  /** Key names in shortcuts (⌘, ⇧ and Alt are the same everywhere). */
  keys: {
    control: string;
    delete: string;
    /** The Shift key on keyboards that print a word on it. */
    shift: string;
    /** Between keys that are pressed one after the other: “G then D”. */
    then: string;
    /** Screen readers only: the name of a key that is shown as a symbol. */
    names: { command: string; shift: string; option: string; control: string; enter: string; backspace: string; up: string; down: string; left: string; right: string };
  };
  copyButton: {
    copy: string;
    copied: string;
    /** Label of the button for two seconds after a copy that did not work. */
    notCopied: string;
    /** Announcement and tooltip after a copy that did not work. */
    failed: string;
    /** Screen readers only, after a value that copies itself: “MD-48291, copy”. */
    copyThis: string;
  };
  /** The four kinds of a Note. Each is the title when the note has none of its own. */
  note: { note: string; tip: string; warning: string; caution: string };
  /** Theme Switch: its name and the three choices. */
  themeSwitch: { label: string; system: string; light: string; dark: string };
  /** Rating: the name of the picture, with the value written in the language of the page, and the names of the five stars to choose from. */
  rating: { value: (value: string) => string; stars: (count: number) => string };
  accordion: { expandAll: string; collapseAll: string };
  alert: { dismiss: string };
  /** Shown in an Alert dialog when its action fails and the error has no message of its own. */
  alertDialog: { actionFailed: string };
  avatar: {
    status: Record<'online' | 'away' | 'busy' | 'offline', string>;
    unknownPerson: string;
    unknownOrganization: string;
    more: (count: number) => string;
  };
  breadcrumbs: { label: string; more: (count: number) => string };
  /** Copy button and, for code wider than the block, the name of its scroll area. */
  carousel: {
    carousel: string;
    slide: string;
    slideLabel: (index: number, total: number) => string;
    slides: string;
    dot: (index: number, total: number) => string;
    previous: string;
    next: string;
    pause: string;
    play: string;
    viewAll: string;
  };
  codeBlock: { copy: string; copied: string; copyFailed: string; label: string };
  form: {
    /** Screen readers only, after a submit with errors: “2 fields need attention”. */
    errorCount: (count: number) => string;
    /** Saving failed for another reason than the input (network, server). */
    saveFailed: string;
  };
  /**
   * Shown at a field that breaks one of its own rules and has no `errorMessage`. One sentence that says what to do.
   */
  validation: {
    /** isRequired, for a field to type in. */
    required: string;
    /** isRequired, for a Select, Combobox, Radio group or Checkbox group. */
    requiredChoice: string;
    /** isRequired on a single Checkbox. */
    requiredCheck: string;
    /** A date or time with an empty part. */
    incompleteDate: string;
    /** isRequired on a Switch. */
    requiredSwitch: string;
    /** type="email" */
    email: string;
    /** type="url" */
    url: string;
    /** pattern, or text that is no number or date. */
    format: string;
    minLength: (min: number) => string;
    maxLength: (max: number) => string;
    /** Number field with commitBehavior="validate". The value comes formatted: “€ 10”. */
    min: (min: string) => string;
    max: (max: string) => string;
  };
  stepper: { label: string; count: (step: number, total: number) => string; completed: string };
  /**
   * Statistics. Stat: the word screen readers hear for the arrow of a change, and what stands in place of a number.
   * Category Bar and Tracker: a part with what it stands for (“Direct: 52%”), and the part that holds the rest.
   */
  stat: { up: string; down: string; flat: string; noData: string; other: string; part: (name: string, value: string) => string };
  /** Meter: how screen readers hear the mark of a target. */
  meter: { target: (value: string) => string };
  colorSwatch: { none: string; copy: (value: string) => string; copyThis: string; copied: string; copyFailed: string };
  colorField: { open: string; format: string; hex: string; swatches: string; invalid: string };
  codeField: { checking: string; right: string; wrong: string; incomplete: (length: number) => string; sentWhenComplete: string };
  bulkActionBar: { label: string; count: (count: number) => string; clear: string; more: string };
  calendar: {
    previousMonth: string;
    nextMonth: string;
    previousYear: string;
    nextYear: string;
    previousYears: string;
    nextYears: string;
    chooseMonth: (title: string) => string;
    chooseYear: (year: string) => string;
    weekNumber: string;
  };
  datePicker: {
    openCalendar: string;
    time: string;
    presets: string;
    beforeMin: (date: string) => string;
    afterMax: (date: string) => string;
    /** The same for a time field. */
    timeBeforeMin: (time: string) => string;
    timeAfterMax: (time: string) => string;
    unavailable: string;
    reversed: string;
    today: string;
    yesterday: string;
    last7Days: string;
    last14Days: string;
    last30Days: string;
    thisMonth: string;
    lastMonth: string;
    availableTimes: string;
  };
  dialog: {
    discardTitle: string;
    discardDescription: string;
    discardAction: string;
    discardCancel: string;
    /** Toast action after a background save failed on the input: opens the dialog with the messages at the fields. */
    reopen: string;
  };
  embed: {
    video: EmbedMessages;
    map: EmbedMessages;
    generic: EmbedMessages;
    privacy: string;
  };
  list: { notIncluded: string };
  listView: { unread: string };
  navigation: {
    skipToContent: string;
    main: string;
    app: string;
    menu: string;
    collapse: string;
    expand: string;
    filter: string;
    noMatch: string;
    /** Site Footer: the names of its two navigation regions. */
    footer: string;
    legal: string;
  };
  onThisPage: { label: string };
  pagination: {
    label: string;
    summary: (from: number, to: number, total: number) => string;
    pageSize: string;
    previous: string;
    next: string;
    page: (page: number) => string;
    pageOf: (page: number, total: number) => string;
    previousShort: string;
    nextShort: string;
    previousNext: string;
  };
  quickSearch: {
    trigger: string;
    loading: string;
    placeholder: string;
    suggestions: string;
    allResults: (query: string) => string;
    noResults: (query: string) => string;
    searchAll: (query: string) => string;
    navigate: string;
    open: string;
  };
  searchField: { clear: string };
  select: { placeholder: string; clearSelection: string };
  /** loading: the row in the list while results load, with the ellipsis of the language (“Loading…”). */
  combobox: { placeholder: string; loading: string };
  slider: { minimum: (label: string) => string; maximum: (label: string) => string };
  /** scrollRegion: name of a table that scrolls sideways and has no caption. */
  table: { columns: string; showColumns: string; scrollRegion: string };
  textField: {
    counter: (count: number, limit: number) => string;
    tooMany: (over: number) => string;
    /** Announcement after a pause. */
    charactersLeft: (left: number) => string;
    charactersTooMany: (over: number) => string;
    showPassword: string;
    hidePassword: string;
    capsLock: string;
  };
  upload: {
    title: string;
    dropTitle: string;
    chooseFiles: string;
    chooseFile: string;
    listLabel: string;
    cancel: (name: string) => string;
    remove: (name: string) => string;
    retry: (name: string) => string;
    retryShort: string;
    uploading: (name: string) => string;
    /** All three values come formatted for the locale: “1.6”, “2.4 MB”, “64%”. */
    progress: (loaded: string, total: string, percent: string) => string;
    typeNotAllowed: (names: string, types: string, count?: number) => string;
    /** A file name in the quotation marks of the language. */
    quote: (name: string) => string;
    /** The size limit in the hint: “max. 10 MB each”. */
    maxSizeHint: (size: string, multiple: boolean) => string;
    tooLarge: (size: string, max: string) => string;
    tooMany: (max: number) => string;
    /** Screen readers only, with the picker button of a required field. */
    required: string;
    uploaded: (name: string) => string;
    failed: (name: string, error: string) => string;
  };
}

/** Texts of the Embed consent for one type. provider: the service (“Example Video”), to: who receives the data (“Example Inc.”). */
export interface EmbedMessages {
  title: string;
  body: (provider: string | undefined, to: string | undefined) => string;
  bodyCompact: (provider: string | undefined, company: string | undefined, to: string | undefined) => string;
  load: string;
  remember: (provider: string | undefined) => string;
}
