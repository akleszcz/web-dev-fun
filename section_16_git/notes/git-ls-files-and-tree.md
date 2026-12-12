# Inspect the index and trees with `git ls-files` and `git ls-tree`

Both commands show entries Git knows about, but they inspect different snapshots:

- `git ls-files` reads the **index** (staging area), which holds the proposed next commit. It contains tracked paths even when there are no staged changes.
- `git ls-tree` reads a **tree object**, usually the tree belonging to a commit such as `HEAD`.

For a submodule, both can show the gitlink's mode and commit ID. With a clean index, the index entry and the committed tree entry normally point to the same submodule commit. If a submodule update is staged but not committed, `git ls-files` shows the staged pin while `git ls-tree HEAD` still shows the pin in the current commit.

## `git ls-files`

By default, the command lists paths from the index:

```sh
git ls-files -- section_16_git/examples/git-demo-submodule
```

Use `--stage` (or `-s`) to include the index entry's mode, object ID, and stage number:

```sh
git ls-files --stage -- section_16_git/examples/git-demo-submodule
```

For a submodule, the output has this form:

```text
160000 <submodule-commit-id> 0 section_16_git/examples/git-demo-submodule
```

Mode `160000` identifies a **gitlink**: the entry points to a commit in a nested repository or submodule. The stage number is normally `0`. During a merge conflict, the index can instead contain stages `1` (common ancestor), `2` (ours), and `3` (theirs).

Other common index modes are:

| Mode | Meaning |
| --- | --- |
| `100644` | Regular, non-executable file |
| `100755` | Executable file |
| `120000` | Symbolic link |
| `160000` | Gitlink to a commit in another repository |

Directories are not normally separate index entries; Git records their files. See the [`git ls-files` documentation](https://git-scm.com/docs/git-ls-files) for its options and output format.

## `git ls-tree`

Use `git ls-tree` to inspect entries in a tree object:

```sh
git ls-tree HEAD -- section_16_git/examples/git-demo-submodule
```

For a committed submodule, the output has this form:

```text
160000 commit <submodule-commit-id>    section_16_git/examples/git-demo-submodule
```

Here `160000` is the mode, `commit` is the entry type, and the object ID is the commit the parent records for that submodule. For a regular file, the type is `blob`; directories are represented by `tree` entries. The [`git ls-tree` documentation](https://git-scm.com/docs/git-ls-tree) describes its output and options.

An object ID shown by `git ls-tree` can identify a **tree object** as well as a blob or commit. An earlier inspection of the notes directory produced this entry:

```text
040000 tree 65ee0867d647ff24e6b8579768c14555d94bf554    section_16_git/notes
```

At that point, `65ee0867d647ff24e6b8579768c14555d94bf554` identified the tree object for `section_16_git/notes`. You can inspect a tree by its ID with `git ls-tree 65ee0867d647ff24e6b8579768c14555d94bf554`, or inspect the current notes tree with `git ls-tree HEAD:section_16_git/notes`. By comparison, the gitlink example's object ID `f15921a54200a340c7b52905e7d6fb90cf031920` identifies the submodule commit. These IDs are illustrative examples, not fixed values; edits and new commits can produce different IDs.

## Compare the two

The index is the version prepared for the next parent-repository commit; `HEAD`'s tree is the version in the current parent commit. To see the staged pin and committed pin side by side, run:

```sh
git ls-files --stage -- section_16_git/examples/git-demo-submodule
git ls-tree HEAD -- section_16_git/examples/git-demo-submodule
```

When the parent working tree is clean, both commands show the same submodule commit ID.

Note that `--stage` means "show the index entry's metadata"; it does not mean “show only pending staged changes.”
