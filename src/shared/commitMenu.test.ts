import { describe, expect, it } from 'vitest';
import { branchMenuEntries, canAmendHead, commitMenuEntries, menuHtml, remoteMenuEntries, tagMenuEntries } from './commitMenu';

describe('commitMenuEntries', () => {
  it('uses the requested labels and separators', () => {
    const entries = commitMenuEntries({
      canReword: true,
      isMerge: false,
      withHead: true,
      visible: () => true,
    });
    expect(entries).toEqual([
      { id: 'c-co', label: 'Checkout (Switch)' },
      'sep',
      { id: 'c-br', label: 'Create Branch' },
      { id: 'c-tag', label: 'Add Tag' },
      { id: 'c-wt', label: 'Create worktree' },
      'sep',
      { id: 'c-mg', label: 'Merge into current branch' },
      { id: 'c-rb', label: 'Rebase current branch on this commit' },
      { id: 'rbi', label: 'Rebase interactive on this commit' },
      { id: 'c-rs', label: 'Reset current branch to this commit' },
      'sep',
      { id: 'c-rw', label: 'History reword' },
      { id: 'c-cp', label: 'Cherry Pick' },
      { id: 'c-rv', label: 'Revert' },
      { id: 'c-dr', label: 'Drop' },
      'sep',
      { id: 'cmp', label: 'Compare with…' },
      { id: 'cmp-head', label: 'Compare with HEAD' },
      'sep',
      { id: 'c-patch', label: 'Create patch' },
      { id: 'c-apply', label: 'Apply patch' },
      'sep',
      { id: 'copyh', label: 'Copy commit hash' },
      { id: 'copys', label: 'Copy subject' },
    ]);
    expect(menuHtml(entries)).toContain('class="menu-sep"');
    expect(menuHtml(entries)).toContain('Checkout (Switch)');
  });

  it('shows Amend after reword when the commit is the branch tip', () => {
    const entries = commitMenuEntries({
      canReword: true,
      canAmend: true,
      isMerge: false,
      withHead: false,
      visible: () => true,
    });
    const ids = entries.filter((entry) => entry !== 'sep').map((entry) => (entry as { id: string }).id);
    expect(ids).toContain('c-am');
    expect(ids.indexOf('c-am')).toBe(ids.indexOf('c-rw') + 1);
    expect(entries).toContainEqual({ id: 'c-am', label: 'Amend' });
  });

  it('shows the squash range entry after cherry-pick and hides it with the menu', () => {
    const squash = { id: 'c-sq', label: 'Squash 2 commits' };
    const base = { canReword: false, isMerge: false, withHead: false, visible: () => true, squashRange: squash };
    const ids = commitMenuEntries(base)
      .filter((entry) => entry !== 'sep')
      .map((entry) => (entry as { id: string }).id);
    expect(ids).toContain('c-sq');
    expect(ids.indexOf('c-sq')).toBe(ids.indexOf('c-cp') + 1);
    const hidden = commitMenuEntries({ ...base, visible: (id) => id !== 'squash' })
      .filter((entry) => entry !== 'sep')
      .map((entry) => (entry as { id: string }).id);
    expect(hidden).not.toContain('c-sq');
    const none = commitMenuEntries({ canReword: false, isMerge: false, withHead: false, visible: () => true })
      .filter((entry) => entry !== 'sep')
      .map((entry) => (entry as { id: string }).id);
    expect(none).not.toContain('c-sq');
  });

  it('hides Amend when it is not allowed or the menu hides it', () => {
    const base = { canReword: false, isMerge: false, withHead: false, visible: () => true };
    for (const canAmend of [false, undefined]) {
      const ids = commitMenuEntries({ ...base, canAmend })
        .filter((entry) => entry !== 'sep')
        .map((entry) => (entry as { id: string }).id);
      expect(ids).not.toContain('c-am');
    }
    const hidden = commitMenuEntries({ ...base, canAmend: true, visible: (id) => id !== 'amend' })
      .filter((entry) => entry !== 'sep')
      .map((entry) => (entry as { id: string }).id);
    expect(hidden).not.toContain('c-am');
  });

  it('rebases the selection onto this commit and hides it when rebase is hidden', () => {
    expect(
      commitMenuEntries({
        canReword: false,
        isMerge: false,
        withHead: false,
        visible: () => true,
        selectedRebase: { count: 2, disabledReason: 'A Git operation is already in progress' },
      }),
    ).toContainEqual({
      id: 'br-rbs',
      label: 'Rebase selected branches on this commit',
      disabled: true,
      title: 'A Git operation is already in progress',
    });
    expect(
      commitMenuEntries({
        canReword: false,
        isMerge: false,
        withHead: false,
        visible: (id) => id !== 'rebase',
        selectedRebase: { count: 1 },
      }).some((entry) => entry !== 'sep' && entry.id === 'br-rbs'),
    ).toBe(false);
  });

  it('hides drop on merge commits and reword when unavailable', () => {
    const labels = commitMenuEntries({
      canReword: false,
      isMerge: true,
      withHead: true,
      visible: () => true,
    }).filter((e) => e !== 'sep').map((e) => (e as { id: string }).id);
    expect(labels).not.toContain('c-dr');
    expect(labels).not.toContain('c-rw');
  });

  it('hides compare with HEAD when the target is already HEAD and when compare actions are hidden', () => {
    const ids = (withHead: boolean, visible: (id: string) => boolean) =>
      commitMenuEntries({ canReword: false, isMerge: false, withHead, visible })
        .filter((e) => e !== 'sep')
        .map((e) => (e as { id: string }).id);
    expect(ids(false, () => true)).toContain('cmp');
    expect(ids(false, () => true)).not.toContain('cmp-head');
    expect(ids(true, (id) => id !== 'compare' && id !== 'compareHead')).not.toContain('cmp');
    expect(ids(true, (id) => id !== 'compare' && id !== 'compareHead')).not.toContain('cmp-head');
  });
});

describe('canAmendHead', () => {
  const head = 'abc123';
  const base = { hash: head, head, currentBranch: 'main', busy: false };
  it('allows the branch tip only', () => {
    expect(canAmendHead(base)).toBe(true);
  });

  it('refuses other commits, detached HEAD, and mid-operation states', () => {
    expect(canAmendHead({ ...base, hash: 'other' })).toBe(false);
    expect(canAmendHead({ ...base, head: null })).toBe(false);
    expect(canAmendHead({ ...base, currentBranch: null })).toBe(false);
    expect(canAmendHead({ ...base, busy: true })).toBe(false);
  });
});

describe('branchMenuEntries', () => {
  it('offers push and PR on the current branch without switch or history actions', () => {
    expect(branchMenuEntries({ current: true, withHead: false, visible: () => true })).toEqual([
      { id: 'br-rn', label: 'Rename branch' },
      { id: 'br-ps', label: 'Push branch' },
      'sep',
      { id: 'cmp', label: 'Compare with…' },
      'sep',
      { id: 'pr', label: 'Create PR' },
      { id: 'ref-colour', label: 'Set label colour…' },
      { id: 'copy', label: 'Copy branch name' },
    ]);
  });

  it('hides push and PR on the current branch when visibility is off', () => {
    expect(
      branchMenuEntries({
        current: true,
        withHead: false,
        visible: (id) => id !== 'push' && id !== 'pr',
      }),
    ).toEqual([
      { id: 'br-rn', label: 'Rename branch' },
      'sep',
      { id: 'cmp', label: 'Compare with…' },
      'sep',
      { id: 'ref-colour', label: 'Set label colour…' },
      { id: 'copy', label: 'Copy branch name' },
    ]);
  });

  it('rebases the selection onto the current branch and disables it when blocked', () => {
    const ontoCurrent = branchMenuEntries({
      current: true,
      withHead: false,
      visible: () => true,
      selectedRebase: { count: 2, disabledReason: 'Commit or stash changes first' },
    });
    expect(ontoCurrent).toContainEqual({
      id: 'br-rbs',
      label: 'Rebase selected branches on this branch',
      disabled: true,
      title: 'Commit or stash changes first',
    });
    expect(ontoCurrent.some((entry) => entry !== 'sep' && entry.id === 'rbi')).toBe(false);
    expect(menuHtml([{ id: 'br-rbs', label: 'Rebase selected branch on this branch', disabled: true, title: 'Commit or stash changes first' }])).toBe(
      '<button type="button" data-act="br-rbs" disabled title="Commit or stash changes first">Rebase selected branch on this branch</button>',
    );
  });

  it('hides the selection rebase when nothing else is selected or rebase is hidden', () => {
    const shown = branchMenuEntries({ current: false, withHead: true, visible: () => true, selectedRebase: { count: 1 } });
    expect(shown).toContainEqual({ id: 'br-rbs', label: 'Rebase selected branch on this branch' });
    expect(branchMenuEntries({ current: false, withHead: false, visible: () => true }).some((entry) => entry !== 'sep' && entry.id === 'br-rbs')).toBe(false);
    expect(
      branchMenuEntries({ current: false, withHead: false, visible: (id) => id !== 'rebase', selectedRebase: { count: 2 } }).some(
        (entry) => entry !== 'sep' && entry.id === 'br-rbs',
      ),
    ).toBe(false);
  });

  it('lists switch and history actions for other local branches', () => {
    const entries = branchMenuEntries({ current: false, withHead: true, visible: () => true });
    expect(entries).toEqual([
      { id: 'br-co', label: 'Checkout (Switch) branch' },
      { id: 'br-rn', label: 'Rename branch' },
      { id: 'br-del', label: 'Delete Branch' },
      { id: 'br-mg', label: 'Merge into current branch' },
      { id: 'br-rb', label: 'Rebase current branch on this branch' },
      { id: 'rbi', label: 'Rebase interactive on this branch' },
      { id: 'br-ps', label: 'Push branch' },
      'sep',
      { id: 'cmp', label: 'Compare with…' },
      { id: 'cmp-head', label: 'Compare with HEAD' },
      'sep',
      { id: 'pr', label: 'Create PR' },
      { id: 'ref-colour', label: 'Set label colour…' },
      { id: 'copy', label: 'Copy branch name' },
    ]);
  });

  it('offers merge, interactive rebase, and a selected-branch rebase on a remote branch', () => {
    expect(remoteMenuEntries({ withHead: true, visible: () => true, selectedRebase: { count: 1 } })).toEqual([
      { id: 'rm-co', label: 'Checkout' },
      { id: 'rm-del', label: 'Delete' },
      { id: 'rm-fi', label: 'Fetch into local' },
      { id: 'rm-mg', label: 'Merge into current branch' },
      { id: 'rm-rb', label: 'Rebase current branch on this branch' },
      { id: 'rm-pl', label: 'Pull' },
      { id: 'rbi', label: 'Rebase interactive on this branch' },
      { id: 'br-rbs', label: 'Rebase selected branch on this branch' },
      'sep',
      { id: 'cmp', label: 'Compare with…' },
      { id: 'cmp-head', label: 'Compare with HEAD' },
      'sep',
      { id: 'pr', label: 'Create PR' },
      { id: 'ref-colour', label: 'Set label colour…' },
      { id: 'copy', label: 'Copy name' },
    ]);
    const hidden = remoteMenuEntries({
      withHead: false,
      visible: (id) => id !== 'rebase' && id !== 'compare' && id !== 'compareHead',
      selectedRebase: { count: 2 },
    });
    expect(hidden.some((entry) => entry !== 'sep' && (entry.id === 'rm-rb' || entry.id === 'rbi' || entry.id === 'br-rbs'))).toBe(false);
    expect(hidden).not.toContain('sep');
    expect(
      remoteMenuEntries({ withHead: false, visible: (id) => id !== 'merge' }).some((entry) => entry !== 'sep' && entry.id === 'rm-mg'),
    ).toBe(false);
  });

  it('offers interactive rebase and a selected-branch rebase on a tag', () => {
    expect(tagMenuEntries({ visible: () => true, selectedRebase: { count: 2 } })).toEqual([
      { id: 'tag-del', label: 'Delete tags' },
      { id: 'tag-push', label: 'Push tags' },
      { id: 'rbi', label: 'Rebase interactive on this tag' },
      { id: 'br-rbs', label: 'Rebase selected branches on this tag' },
      { id: 'ref-colour', label: 'Set label colour…' },
      { id: 'copy', label: 'Copy name' },
    ]);
    expect(tagMenuEntries({ visible: (id) => id !== 'rebase' }).some((entry) => entry !== 'sep' && entry.id === 'rbi')).toBe(false);
    expect(tagMenuEntries({ visible: (id) => id !== 'delete' }).some((entry) => entry !== 'sep' && entry.id === 'tag-del')).toBe(false);
  });

  it('hides the label colour action when visibility is off', () => {
    expect(
      branchMenuEntries({ current: false, withHead: false, visible: (id) => id !== 'colour' }).some(
        (entry) => entry !== 'sep' && entry.id === 'ref-colour',
      ),
    ).toBe(false);
  });
});
