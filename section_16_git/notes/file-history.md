# File history, renames, and copies

## Git stores snapshots, not rename records

Each commit records a snapshot of paths and their contents; it does not store a separate rename or copy operation. `git mv old-path new-path` moves the file and stages the change. When Git later compares snapshots, it can infer a rename or copy from the files' similarity. The result depends on the similarity threshold and the options used.

## Follow a file across a rename

`git log -- <path-to-file>` shows commits affecting that path:

```sh
git log -- <path-to-file>
```

By default, this path-limited history does not continue into earlier filenames. Add `--follow` to ask Git to detect renames and continue the file's history under its previous names:

```sh
git log --follow -- <path-to-file>
```

`--follow` works with one file path.

## Rename detection and similarity

`git show` normally prints a patch: a line-by-line diff showing removed and added lines with surrounding context. Add `--name-status` to suppress the patch and show only which paths changed and how, using status letters such as `A` (added), `M` (modified), and `D` (deleted). Rename detection is enabled by default for `git show`, unless configuration disables it. Use `--no-renames` to turn it off or `-M` to enable it explicitly. The default similarity threshold is 50%; attach a percentage to `-M` to choose another threshold:

```sh
git show --name-status --no-renames <rename-commit>
git show --name-status -M <rename-commit>
```

The status output can show a rename such as `R070`; the number means Git inferred a rename with 70% similarity. A higher threshold is stricter; `-M100%` requires an exact match. A lower threshold is more permissive. If a pair falls below the chosen threshold, Git shows a deletion and an addition instead; this affects the displayed comparison, not the commits themselves.

```sh
git show --name-status -M100% <rename-commit>
```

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

Use `git log --follow` to show the component's history under both names. Then compare Git's default rename detection with an exact-match threshold:

```sh
git log --oneline --follow -- src/components/TeamMemberBadge.jsx
git show --name-status rename-with-edit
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
