export type RemoteInfo = { name: string; fetchUrl: string; pushUrl: string };

export type IssueLink = { regex: string; url: string; global?: boolean };

export type PullRequestConfig = {
  provider: string;
  hostRoot?: string;
  sourceRemote?: string;
  destRemote?: string;
  destBranch?: string;
};

export type RepoSettings = {
  hideRemotes: string[];
  issueLinking: IssueLink | null;
  pullRequest: PullRequestConfig | null;
  showRemotes?: boolean;
  showStashes?: boolean;
  showTags?: boolean;
  showAllRefs?: boolean;
  showWorktrees?: boolean;
  showReflogs?: boolean;
  firstParent?: boolean;
  /** When a branch filter is on, keep branch labels that share a checked ref's commit. Defaults to shown. */
  showSameCommitBranches?: boolean;
};

export function defaultRepoSettings(): RepoSettings {
  return { hideRemotes: [], issueLinking: null, pullRequest: null };
}

export type DialogKeyLike = {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  isComposing?: boolean;
};

/** Ctrl+Enter (Cmd+Enter on macOS) confirms a dialog, including from a textarea where plain Enter inserts a newline. */
export function isCtrlEnterSubmitKey(ev: DialogKeyLike): boolean {
  return ev.key === 'Enter' && Boolean(ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.isComposing;
}

export function applySpaceSubstitution(value: string, mode: 'keep' | 'hyphen' | 'underscore'): string {
  if (mode === 'hyphen') return value.replaceAll(' ', '-');
  if (mode === 'underscore') return value.replaceAll(' ', '_');
  return value;
}

export function defaultDialogs() {
  return {
    addTagPushToRemote: false,
    addTagType: 'Annotated' as const,
    applyStashReinstateIndex: false,
    cherryPickNoCommit: false,
    cherryPickRecordOrigin: false,
    createBranchCheckOut: false,
    deleteBranchForce: false,
    fetchIntoLocalForce: false,
    spaceSubstitution: 'keep' as const,
    mergeNoCommit: false,
    mergeNoFastForward: true,
    mergeSquash: false,
    mergeSquashMessageFormat: 'subject' as const,
    popStashReinstateIndex: false,
    pullNoFastForward: false,
    pullRebase: false,
    pullSquash: false,
    pullSquashMessageFormat: 'subject' as const,
    rebaseIgnoreDate: false,
    rebaseInteractive: false,
    resetBranchMode: 'mixed' as const,
    resetUncommittedMode: 'mixed' as const,
    stashIncludeUntracked: true,
  };
}
