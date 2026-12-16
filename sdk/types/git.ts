/** Public data only. There is no path, command line or remote transport on this interface. */
export type GitError =
  | 'no_workspace'
  | 'not_git'
  | 'empty'
  | 'workspace_changed'
  | 'history_changed'
  | 'invalid_cursor'
  | 'unknown_ref'
  | 'unknown_commit'
  | 'too_large'
  | 'unavailable';
export interface ActiveWorkspace {
  name: string;
  git?: { workspace: string; label: string };
}
export interface GitRef {
  name: string;
  sha: string;
}
export interface GitRow {
  sha: string;
  parents: string[];
  author: string;
  authoredAt: number;
  subject: string;
}
export interface GitFile {
  status: 'A' | 'M' | 'D' | 'T';
  path: string;
}
export interface HistoryPage {
  kind: 'history';
  version: string;
  head: string | null;
  branch: string | null;
  refs: GitRef[];
  rows: GitRow[];
  next: string | null;
}
export interface CommitPage {
  kind: 'commit';
  version: string;
  sha: string;
  parents: string[];
  message: string;
  files: GitFile[];
  next: string | null;
}
export interface GitReader {
  history(
    workspace: string,
    ref?: string | null,
    cursor?: string | null,
    limit?: number,
  ): Promise<HistoryPage>;
  commit(workspace: string, version: string, sha: string, cursor?: string | null): Promise<CommitPage>;
}
