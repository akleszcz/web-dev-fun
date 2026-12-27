# File history, renames, and copies

## Git stores snapshots, not rename records

Each commit records a snapshot of paths and their contents. It does not store a separate rename or copy operation. `git mv old-path new-path` moves the file and stages the change, but the commit still records the resulting snapshot. When showing history or a diff, Git can infer a rename or copy by comparing file contents across snapshots. The result depends on similarity and the options used.

## Follow a file across a rename

Use `--follow` with `git log` to continue a file's history beyond its current path:

```sh
git log --follow -- src/components/TeamMemberBadge.jsx
```

`--follow` works with one file path. Git uses rename detection to connect the current path to its previous name.

## Rename detection and similarity

Use `-M` to detect renames when showing a commit:

```sh
git show --name-status -M <rename-commit>
```

The status output can show a rename such as `R099`, meaning Git inferred a rename with a 99% similarity score. The default similarity threshold is 50%. A higher threshold is stricter; `-M100%` requires an exact match:

```sh
git show --name-status -M100% <rename-commit>
```

Lowering the threshold can let Git detect a rename with more changes to the file, for example with `-M20%`. If the similarity does not meet the chosen threshold, Git shows a deletion and an addition instead. The commits still contain the file contents; Git simply did not connect the two paths as a rename in that view.

## Copy detection

Use `-C` to detect copies as well as renames:

```sh
git show --name-status -C <copy-commit>
```

By default, Git looks for copies from files that were also modified in that commit. Repeating the option searches unchanged files as possible copy sources:

```sh
git show --name-status -C -C <copy-commit>
```

Two `-C` options have the same effect as `--find-copies-harder`. This can take more work in a large repository because Git considers more possible source files. A status such as `C096` means Git inferred a copy with 96% similarity.

## Demo outline

The planned template uses a few standalone JSX components; it does not need a React project or build step. Its setup script will create a local repository with commits that rename and copy those files. In the demo:

1. Use `git log --follow` to trace the renamed component.
2. Use `git show --name-status -M` on the rename commit, then compare it with `-M100%`.
3. Use `-C` on a copy from a file changed in the same commit, then `-C -C` on a copy from an unchanged file.

The commit messages will identify the relevant commits; replace `<rename-commit>` and `<copy-commit>` above with their IDs.

See the [`git log` documentation](https://git-scm.com/docs/git-log), [diff options](https://git-scm.com/docs/diff-options), and [`git mv` documentation](https://git-scm.com/docs/git-mv) for details.
