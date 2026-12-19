# `git checkout`, `git switch`, and `git restore`

`git checkout` is an older, overloaded command: it can switch branches or commits and restore files. Git added `git switch` for switching branches or commits, and `git restore` for restoring file paths. The newer commands make the intent clearer, but they are not exact aliases and do not cover every `checkout` option.

## Switch branches or commits

These commands switch to a branch:

```sh
git checkout main
git switch main
```

To create a branch and switch to it in one step, use `-c` (short for `--create`). The new branch starts at the current commit. The older `checkout` equivalent is `-b`:

```sh
git switch -c demo-branch
git checkout -b demo-branch
```

To inspect a particular commit without switching to a branch, use detached mode:

```sh
git checkout --detach <commit>
git switch --detach <commit>
```

When given a commit directly, `git checkout <commit>` already detaches `HEAD`, so `--detach` is redundant in the examples above; it makes the intent explicit. The option matters when the argument names a branch:

```sh
git checkout main             # HEAD attaches to the main branch
git checkout --detach main    # HEAD points to main's current commit, not the branch
```

`git switch` has the same distinction between `git switch main` and `git switch --detach main`. In detached `HEAD` state, new commits do not move `main`. If you switch away without creating a branch, Git can usually help you find the commit in the reflog for a while, but an unreferenced commit may eventually be garbage-collected. Create a branch before switching away if you want to keep the commit long term.

## Restore files

Suppose you made an unstaged edit to `README.md` and want to restore the version in the index. Either command does that:

```sh
git checkout -- README.md
git restore README.md
```

To restore `README.md` from an older commit, both the index and working tree can be updated with:

```sh
git checkout <commit> -- README.md
git restore --source=<commit> --staged --worktree -- README.md
```

The restored version is staged, ready for the next commit. `git restore` makes it explicit whether the index, working tree, or both should be updated. These restore operations can discard changes in the affected file, so check the path and source first.

See the [`git checkout`](https://git-scm.com/docs/git-checkout), [`git switch`](https://git-scm.com/docs/git-switch), and [`git restore`](https://git-scm.com/docs/git-restore) documentation for the full options and behavior.
