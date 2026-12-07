# Changelog

## v0.9.2

### Fixes

- Render `iso` and `isoDate` dates in local time instead of UTC.

## v0.9.1

### Features

- Delete local and remote tags together from one `Delete tag` dialog.
- Confirm dialogs with Ctrl+Enter (Cmd+Enter on macOS)

### Fixes

- Strip the trailing record newline from one-line commit messages in History reword.
- Show four rows in the History reword message box.

## v0.9.0

### Features

- Move between commits with the Up and Down arrow keys, and open or close the details with Enter.
  - The arrows skip commits hidden by the date or person filter and scroll to keep the selected row in view.
  - When the details are closed, the arrows move only the selection. Dialogs, menus, and text fields keep their own arrow keys.
- Amend the checked-out branch tip from its context menu.
  - Edit the subject and body, and optionally include staged changes (off by default).
  - Amend refuses to run when staged changes are left unchecked, and it can be undone.
- Squash consecutive commits at the branch tip into one commit from their context menu.
  - The range must start at the tip with no gaps, merges, or the root commit. A dialog edits the combined message, and the result can be undone.
- Worktree chips show a dot when that worktree has uncommitted changes.
  - The dots update when the graph loads or refreshes.
- Open a terminal in a worktree folder from its context menu (`Open terminal here`).
- Copy a worktree display name or its full path from its context menu.
- Worktree chips with duplicate folder names show parent segments until each name is unique.
- Show a local branch and its remote-tracking branch in the same graph lane when both match lane priority rules (`git-graph-ray.graph.lanePriorityCombineRemotes`, default on).
  - Turn it off in Graph Settings to show them on separate lanes.
- Include every ref with `history.allRefs` (`git log --all`), including refs outside branches, remote-tracking branches, and tags.
  - Turn it on in Graph Settings to show all refs; remote, stash, and tag toggles are disabled while it is on. The graph stores a different choice for one repository when you change it there.

### Changes

- Group the help dialog's "Also" tips into six labeled sections.
  - Fetching and reloading, settings, branches/tags/labels, selecting and comparing, files and folders, and filtering the graph.
- Replace the repository dropdown with a picker button and a radio-button list.
  - The button shows the current folder name; each row shows a disambiguated name and its full path. The button hides when only one repository is open.
  - The picker is headed with `Worktrees` and keeps its help button inside; closing the picker also closes the help.

### Fixes

- Open File in a diff tab opens the file in the working tree.
  - Before, the path included the revision shown in the tab, so the file was not found. Paths outside the repository are not opened, and a file missing from the working tree shows a short message.
- Keep the bold label on the branch that is checked out when several local branches point at the same commit.
  - Checking out another of those branches updates that label.
- Open the repository menu on the worktree or main folder that VS Code has open.
  - A worktree chosen in that menu stays selected. Sibling folders such as `repo` and `repo-feature` are not treated as the same folder.
- Reload a graph opened on a linked worktree after a checkout, commit, or branch move in that worktree.
  - The graph now watches the Git folders that Git reports for the worktree instead of its `.git` file.
- Close one UI layer at a time with Escape.
  - Closing Find, Graph Settings, a filter, the repository picker, the undo or redo history, or the column menu keeps the details pane open, and those menus now close on Escape.
- Copy settings saved under pre-v0.8.0 keys to the new keys once, for User and Workspace Settings.
  - A new key that already has a value is kept. The old entries stay in settings.json so they can be checked and deleted. `commitDetailsView.autoCenter` and `enhancedAccessibility` have no new key and are not copied.
- Show the reason instead of an empty graph when Git cannot read branches, tags, or commits.
  - The Git Graph Ray output records it. A Refresh that fails keeps the graph that was showing; automatic reloads that fail only write to the output. A failure to list remotes or worktrees is written to the output and the graph still loads.
- Bundle `@vscode/l10n` into the host build.
  - The SSR build left it as an external runtime require, but `node_modules` is not shipped in the `.vsix`.
- Keep the help dialog inside the viewport.
  - Shortcut pills stay readable in the light theme.
- Use light-theme-safe colors for branch and tag chips, ref labels, file and signature colors, buttons, and banners, so text stays readable on a light background.
- Worktree chip tooltips show the full worktree path, with the uncommitted-changes note appended when dirty.
- Give the conflict Continue and Abort buttons light-theme-safe colors.

## v0.8.0

### Features

- Get Version Information shows the extension version and the Git version on separate lines, with a Copy button.
- Compare two commits from their common parent.
  - The file list splits into changes only on each side and files changed on both. Each section can be collapsed.
  - In Tree view, files changed on both use the same folder tree, with one row for each side.
  - Opening a file shows that side's diff from the common parent, so the other side's work is not shown as deletions.
  - Snapshot switches back to the direct diff. A comparison with no common parent stays on the direct diff.
- Tint each compare section so the two sides and the files changed on both are easier to tell apart. When the comparison is a branch, the heading shows that branch name instead of the short hash.
- Choose the graph background in Graph Settings: auto, dark, or light (`git-graph-ray.graph.background`). Dark is the default. Dark and light stay fixed. Auto follows the VS Code theme.
- Reload the graph after a commit or amend in Source Control. Turn that off with `git-graph-ray.history.autoRefresh`, or in Graph Settings. Refresh still reloads.

### Changes

- [BREAKING] Settings use a new set of keys. Values saved under the previous keys are ignored, because those keys are no longer registered. Since v0.9.0 the old values are copied to the new keys automatically, once for User and Workspace Settings; old entries can be checked and deleted. See [docs/upgrade.md](docs/upgrade.md) for the old-to-new key table.

### Fixes

- Interactive rebase closes its terminal when the rebase succeeds. A rebase that stops stays open.
- A remote branch with no local branch shows the cloud icon and then the name, as in `origin/branch`. There is no slash between the icon and the remote name.
- An open graph follows Settings changes. Appearance is redrawn. Commit and repository load settings reload the graph.
- Controls in the graph write the user or workspace value that is currently in effect.
- Remote, tag, stash, worktree, reflog, and first-parent choices in the graph are kept for that repository only when they differ from `history.*`.
- `history.pageSize` and `history.pageMore` are at least 1.
- `menus` lists the action ids. Copy stays available.
- Changing `startup.keepWebview` reopens an open graph tab and the Contributors tab.
- Right-click in the commit details copies the selected text. Most of that panel was showing only Apply patch, which also blocked copying the commit message.
- Widen the Cherry-pick dialog to about 400px, the same width as Add tag. Long commit subjects wrap inside that width.
- A one-line Cherry-pick no longer shows a scrollbar. The list scrolls only after it is taller than about 10rem. Drag the dialog corner to resize it; a larger frame gives the commit list more room. Cancel closes the dialog.
- Open Reword at about 400px. Dragging the message box resizes the dialog with it.
- While the graph is focused, Ctrl/Cmd+R refreshes and Ctrl/Cmd+S jumps to the stash. Those keys no longer run Open Recent, Reload Window, or Save. Ctrl/Cmd+Shift+S jumps to the previous stash.
- A dark VS Code theme on a Mac in Light appearance no longer paints the graph cream. Auto reads the theme class VS Code puts on the page.

## v0.7.1

### Features

- Add Ray Cat motions (Create branch, Add/Delete tag, Rename, Pull, Push, Cherry-pick, Checkout)

## v0.7.0

### Features

- Draw each Ray Cat on its own small canvas and move that canvas with the cat.
- Add Ray Cat motions

## v0.6.2

### Features

- Jump to a branch, tag, or worktree from Branches/Tags. A bordered button to the left of the checkbox scrolls the graph to that commit. If that commit is further down, the history loads first.
- Drag the Branches/Tags frame to resize the menu. It opens at 400px and keeps that width when switching Branch, Tag, and Worktree. Long names are shortened, and the full name shows on hover. The size is kept the next time the menu opens.

## v0.6.1

### Features

- Merge a remote branch into the current branch from that label's context menu. The dialog matches merging a local branch (no commit, no fast-forward, squash).
- Rebase the current branch onto a remote branch from that label's context menu. The dialog matches rebasing onto a local branch (ignore date, interactive). The revision is `refs/remotes/…`, so a local branch of the same name is not used.
- Show the branches in the Merge and Rebase dialogs. Merge lists the current branch as into and the branch or commit being merged as from. Rebase lists the new base as onto and the current branch, or each selected branch, as from. The dialogs are wider so the names fit.
- Rebase selected local branches onto a remote branch, a tag, or a commit. Ctrl/Cmd+click the branches, then right-click that target.
- Rebase the current branch interactively onto a local branch, remote branch, or tag from that label's context menu. It opens in the integrated terminal, the same way a commit already does.

### Changes

- Widen the Add tag dialog to about 400px, the same width as Create branch.

### Fixes

- Size the Rename branch dialog to the same width as Create branch.
- Keep the unmerged-branch warning visible in the Delete branch dialog after force is checked.

## v0.6.0

### Features

- Keep matching branches on the left with `git-graph-ray.graph.lanePriority`. Keys are globs (`release*` matches `release/1.0`) and values are priorities. A larger number stays further left. The highest match wins. Add, edit, and delete patterns from Graph Settings.
- Split the toolbar settings into Graph Settings (appearance, general, lane priority) and Repository Settings (remotes, issue linking, pull request).
- Colour branch and tag labels with `git-graph-ray.referenceLabels.colours` (now `git-graph-ray.labels.colors`). Keys are globs (`release*` matches `release/1.0`) and values are hex colours. The first match wins. The same colour is used on the graph, in Branches/Tags, and in Compare with….
- Right-click a branch, remote branch, or tag label and choose Set label colour. The dialog starts from that name, so `feature/hoge` can be edited to `feature/*`. The colour is chosen in the picker or typed as hex.

### Changes

- Leave ignore date unchecked in the Rebase dialog. `git-graph-ray.dialog.rebase.ignoreDate` (now `git-graph-ray.actions.rebaseIgnoreDate`) defaults to off.

### Fixes

- Set label colour still saves when VS Code reports that `git-graph-ray.referenceLabels.colours` (now `git-graph-ray.labels.colors`) is not a registered configuration. The colour is kept and copied into User Settings once the setting is registered.
- Highlight the commit a comparison starts from in gold, so it is distinct from the usual selection color. The other commit stays purple.

## v0.5.2

### Fixes

- Branch and tag labels use the same font size as the commit title.

## v0.5.0

### Features

- Pull can rebase. The Pull dialog chooses rebase, no fast-forward, or squash. Rebase turns the other two off.
- Shift+click selects the commits between two rows. Ctrl/Cmd+click adds or removes individual commits, so the selection does not have to be contiguous. Two selected commits show the diff between them. Three or more close the details. Cherry-pick applies the selection oldest first and skips merge commits.
- Stash the files selected in uncommitted changes, with an optional message. Untracked files in the selection are included.
- Open a conflicted file in the VS Code merge editor from its name on the in-progress banner.
- Create a patch from a commit, a commit range, selected files, or the working tree. Apply a patch to the working tree, or as commits when the file is a format-patch mailbox.
- Auto fetch while the graph tab is open. It is off by default. The interval is `git-graph-ray.repository.autoFetchInterval` (now `git-graph-ray.fetch.everySeconds`; default 180 seconds, minimum 15).
- Attach every remote of the same branch to the local label on that commit. One or two remotes show the remote name with a cloud icon. Three or more show cloud icons until clicked, then the names. An arrow collapses them again.
- Remote branch labels can show a wide cloud icon instead of the `remotes/` prefix (`/origin/main`). Set `git-graph-ray.referenceLabels.remoteBranchPrefix` to `Text` to show `remotes/origin/main` again.

### Changes

- Draw only the on-screen part of the graph, and join vertical segments of the same stroke into one path. Scrolling updates commit rows only when the visible window, details gap, or selection changes.
- Branch and tag labels use a larger font in the same chip height, so the letters fill the space above the text.
- Show other branches on the same commit in Branches/Tags. Uncheck it to hide local and remote branch labels that point at a checked ref's commit but were not checked. Tags, worktrees, and detached HEAD stay. It is on by default.

## v0.4.0

### Features

- Rebase several local branches onto one branch. Ctrl/Cmd+click branch labels to select them, then right-click the target branch and choose Rebase selected branches on this branch.
- In the confirmation dialog, choose ignore date, whether to return to the previous branch or stay on the last branch, and whether a failure skips that branch or stops the rest. Interactive rebase stays on the single-branch action.
- On a conflict, abort the rebase before skipping or stopping. The same choice applies to other failures, such as a branch checked out in another worktree. Already up to date counts as success.
- Disable the action while tracked changes are uncommitted or another Git operation is in progress. Untracked files alone do not block it.
- Record the whole batch as one undo.
- Highlight the selected branches on the graph. Their history stays bright, including the lane segments that pass other commits, and the other lines fade.
- Compare a commit, local branch, or remote branch with another revision. Right-click and choose Compare with… to search local branches, remote branches, tags, or a commit hash, or choose Compare with HEAD.
- Show that diff in the same commit details view as Ctrl/Cmd+click. The details panel opens on the row of the commit or branch you right-clicked.
- Choose one or more remotes when adding a tag. Nothing is selected by default. Selected remotes are pushed after the local tag is created. A failed push stops there and leaves the local tag.
- Choose one or more remotes when pushing a tag.
- Show a check beside a remote that already has the tag on the same commit, and a warning when that remote tag points at a different commit. A spinner shows while the lookup is in progress.
- Show the Git error in the Add Tag and Push Tag dialogs when `git ls-remote --tags` fails. Creating or deleting the local tag still works.
- Reuse `git ls-remote --tags` results for `git-graph-ray.repository.remoteTags.cacheSeconds` (now `git-graph-ray.fetch.tagCacheSeconds`; default 300 seconds). Set it to 0 to query every time. Pushing or deleting a remote tag from this extension drops that remote's cache.

### Changes

- `git-graph-ray.dialog.addTag.pushToRemote` (now `git-graph-ray.actions.tagPush`) pre-selects the preferred remote (origin, or the first remote) in the Add Tag dialog.

### Fixes

- Dim the first curve of a branch that was not selected. Only lines that already carry the selected history stay bright.

## v0.3.0

### Features

- Filter the graph by author or committer from the Contributor popover.
- Open a Contributors tab that lists each person's commits and added and deleted lines. Open it from the Activity button in that popover, or with the View Contributors command.
- Limit the Contributors list to the last 7, 30, or 90 days, the last 12 months, or a custom date range. The Author tab uses author date. The Committer tab uses committer date.
- Search subject, author, hash, commit message, ref names, and diffs across the whole history. Jump to a hit that is not loaded yet. A `+` after the count means the search stopped at the cap.
- Open the history of a file from its row or context menu. The graph follows that path until Show all commits.
- Open `git blame` for a file in an editor.
- Show an in-progress merge, rebase, cherry-pick, or revert, including conflicted files, with Continue and Abort.
- Show how many commits the checked-out branch is ahead of and behind its upstream.
- In the commit details file tree, Ctrl/Cmd+click a folder to expand or collapse it together with every nested folder.
- Right-click a folder to Expand, Collapse, or Collapse child folders. Collapse child folders keeps that folder open and closes the folders inside it.
- Copy a folder path, copy its full path, or open the folder in the file manager from the folder context menu.
- Copy a file's full path from the file context menu. The F and R buttons on each file row copy the full path and the relative path.
- Show added lines in green and deleted lines in red on each file. Hide a side that is zero, and hide counts for binary files.

### Changes

- Rebuild the graph lines only when the commits, date filter, details gap, or theme change. Scrolling updates the visible rows and leaves the open commit details in place.
- Keep column widths, the date filter, and the selected commit when the graph for that repository is opened again.
- Set the commit details left pane minimum to 470px and the right pane minimum to 300px. When the two panes together are at least 940px, the divider starts in the middle.
- Double-click the divider to fit the left pane to the metadata rows, excluding the commit message. The pane stays within the window and does not go below its minimum.
- Show the full-hash copy control as an icon and F. The email, name, and name-and-email copy controls are icons only.
- Scroll the page horizontally while commit details are open when the window is narrower than the graph column plus both pane minimums.
- Use the Explorer chevron for expanding and collapsing folders in the commit details file tree.

## v0.2.2

- Update README and screenshots. Old screenshots were moved out of the resources directory.

## v0.2.1

### Changes

- Lower the minimum Visual Studio Code version to 1.120 so the extension can appear in Cursor from the Open VSX Registry.

### Fixes

- Update npm package for fixing vulnerabilities

## v0.2.0

### Features

- Add Undo and Redo for local Git operations. The header buttons and Ctrl/Cmd+Z or Ctrl/Cmd+Shift+Z apply one step. History stays in the window (up to 50 entries) and is discarded when the repository no longer matches it.
- Preview the before and after graphs, ref changes, and the Git commands that will run. `git-graph-ray.undo.preview` (default on) skips the graphs; a remote warning or a hard reset with uncommitted changes still asks first.
- Switch the preview between a vertical stack and side by side, and hide unrelated branches. Commits and branch labels that exist on only one side are faded and dashed.
- Record commits and amends made in Source Control, and undo them with `git reset --soft` so the changes stay staged.
- Warn when an operation involves a remote. Remote-tracking refs are not moved. Worktree operations and interactive rebase are not recorded.
- Undo or redo several steps at once from the history menu beside Undo and Redo.
- Add Show HEAD to the undo preview so the checked-out branch stays visible.
- Add a Signature column on the right of the commit list. It shows whether a commit is signed and the type (GPG, SSH, or X.509) without verifying every commit. The column is visible by default.
- Add a collapsible Signature row under Committer Date in the details panel. It starts collapsed and expands in place.
- Show verification fields when Git can check the signature: status, signer, key, fingerprint, primary key, and trust.
- Read extra fields from the signature itself. SSH shows key type, hash algorithm, namespace, and fingerprint. GPG shows the public-key algorithm, hash algorithm, signature time, key expiration, and signature expiration.
- Warn when deleting a local branch that is not fully merged, and keep OK disabled until force is checked. The check matches `git branch -d`: merged into the upstream when one exists, otherwise into HEAD.
- Open Git action dialogs beside the pointer, and keep them inside the window.
- Log each Git command this extension runs to the Output channel Git Graph Ray, in the same `> git ... [Nms]` form as the VS Code Git extension. Quote values that a terminal would not accept as bare words, so the line can be pasted into a terminal.

### Changes

- Change extension icon.
- Rename Filter to Branches/Tags, and add icons to Branches/Tags, Dates, and Find.
- Label Undo, Redo, Fetch, and Refresh, and color header buttons by action: filter, Git, and jump.
- Remove `repository.commits.showSignatureStatus`. The details panel always includes signature information.
- Draw worktree labels with a folder icon.
- Style OK and Save as primary buttons, and leave Cancel as a normal button.
- Write `git log --format` separators as `%x1e` and `%x1f` instead of raw control characters.

### Fixes

- Keep an SSH-signed commit marked signed when Git reports no signature because `gpg.ssh.allowedSignersFile` is not configured.
- Show branch, tag, and other labels on commits that load when scrolling further down the graph.

## v0.1.5

### Features

- Add a Dates filter that hides loaded commits by author date or committer date. Uncheck a year or month; the graph line stays connected across the hidden commits.
- Add a Create worktree dialog with a parent folder, folder name, destination preview, and a warning when the path is inside the main worktree.

### Fixes

- Show the Committer Date column at its own width when Committer is hidden, instead of collapsing it into the hidden column.
- Make column resize set the column's actual width, and scroll horizontally when the columns do not fit.

## v0.1.4

### Fixes

- Reuse the open Git Graph Ray tab when the editor restarts or the status bar button is pressed, instead of opening another tab each time.
- Draw rounded lane changes as VS Code-style elbows instead of full-height S-curves, including when commit details stretch the graph.
- Peel merge-commit edges off at the merge even when the second parent is the next row.

## v0.1.3

### Features

- Let Push branch pick remotes (multi-select when several exist), optionally set-upstream, and choose normal / force-with-lease / force.
- Show a wait cursor and a spinner next to the pointer while Git actions (checkout, merge, rebase, cherry-pick, reset, refresh, fetch) run, even if the mouse stays still.

### Changes

- Dim only commit text when Mute Merge Commits is on; keep the graph column at full opacity.
- Include `CHANGELOG.md` in the VSIX so Marketplace Resources can show Changelog.

### Fixes

- Show Push branch and Create PR when right-clicking the checked-out branch.
- Adjust modal padding.

## v0.1.2

### Fixes

- Fix `Webview is disposed` error when closing the Git Graph Ray tab.
- Stop Refresh from looping about every second on newer VS Code.
- Do not jump or scroll to the open commit details panel on refresh or checkout.

## v0.1.1

First alpha release.
