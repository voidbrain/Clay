/* What /clay/list.json holds (F-022-T01): written by cli/library.ts, shown by list.ts. */

/** One file as the page gets it. */
export interface LibraryFile {
  key: string;
  /** The title in the file, or the file's name when it has none to read. */
  title: string;
  kind: 'page' | 'board';
  /** The folder under docs/design/ that holds it, such as F-004; empty in a folder the owner added. */
  feature: string;
  /** Last change, in milliseconds. */
  changed: number;
  /** Why the file cannot be shown. */
  problem?: string;
}

export interface Library {
  groups: { name: string; files: LibraryFile[] }[];
  /** Settings or folders that could not be read, in words. */
  problems: string[];
}
