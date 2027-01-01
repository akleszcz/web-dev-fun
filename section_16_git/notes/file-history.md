# File history, renames, and copies

## Git stores snapshots, not rename records

Each commit records a snapshot of paths and their contents; it does not store a separate rename or copy operation. `git mv old-path new-path` moves the file and stages the change. When Git later compares snapshots, it can infer a rename or copy from the files' similarity. The result depends on the similarity threshold and the options used.

## Follow a file across a rename

Use `--follow` with `git log` to see a file's history under its previous names:

```sh
git log --follow -- src/components/TeamMemberBadge.jsx
```

`--follow` works with one file path. Git uses rename detection to connect the current path to its previous name.

## Rename detection and similarity

To inspect a commit's file changes without the patch text, use `--name-status`. It lists paths with status letters such as `A` (added), `M` (modified), and `D` (deleted). Add `-M` to have Git identify similar deleted and added paths as a rename:

```sh
git show --name-status -M <rename-commit>
```

The status output can show a rename such as `R070`; the number means Git inferred a rename with 70% similarity. The default similarity threshold is 50%. To require an exact match, raise the threshold to 100%:

```sh
git show --name-status -M100% <rename-commit>
```

Lowering the threshold, for example to `-M20%`, lets Git match files with more changes between them. If a pair falls below the chosen threshold, Git shows a deletion and an addition instead. The contents remain in their respective commits; Git simply did not connect the paths as a rename in that view.

## Copy detection

Use `-C` to detect copies as well as renames:

```sh
git show --name-status -C <copy-commit>
```

By default, Git looks for copies from files that were also modified in that commit. To include unchanged files as possible copy sources, repeat `-C`:

```sh
git show --name-status -C -C <copy-commit>
```

Two `-C` options have the same effect as `--find-copies-harder`. This can take more work in a large repository because Git considers more possible source files. A status such as `C076` means Git inferred a copy with 76% similarity.

## Demo outline

From the root of `web-dev-fun`, use a POSIX-compatible shell to generate the local repository and enter it. On Windows, use Git Bash or WSL:

```sh
./section_16_git/scripts/file-history/setup-demo.sh
cd section_16_git/demos/file-history
```

Trace the renamed component, then compare the default rename detection with an exact-match threshold:

```sh
git log --oneline --follow -- src/components/TeamMemberBadge.jsx
git show --name-status -M rename-with-edit
git show --name-status -M100% rename-with-edit
```

On the rename commit, default detection reports `R070` for `PersonBadge.jsx` → `TeamMemberBadge.jsx`. At `-M100%`, Git reports a deletion and an addition because the files are not identical.

Compare copy detection when the source file changed in the same commit and when it did not:

```sh
git show --name-status -C copy-from-modified-source
git show --name-status -C copy-from-unchanged-source
git show --name-status -C -C copy-from-unchanged-source
```

The first copy is reported as `C060` from `TeamMemberBadge.jsx` to `ReviewerBadge.jsx`. The second remains an addition with one `-C`; repeating `-C` reports it as `C076` from `StatusPill.jsx` to `ReviewerStatusPill.jsx`. The setup script creates these tags so the commands do not depend on memorizing commit hashes.

See the [`git log` documentation](https://git-scm.com/docs/git-log), [diff options](https://git-scm.com/docs/diff-options), and [`git mv` documentation](https://git-scm.com/docs/git-mv) for details.
