# `git checkout`, `git switch`, and `git restore`

`git checkout` is an older, overloaded command: it can switch branches or commits and restore files. Git added `git switch` for switching branches or commits, and `git restore` for restoring file paths. The newer commands make the intent clearer, but they are not exact aliases and do not cover every `checkout` option.

## Switch branches or commits

These commands switch to a branch:

```sh
git checkout main
git switch main
```

To inspect a particular commit without switching to a branch, use detached mode:

```sh
git checkout --detach <commit>
git switch --detach <commit>
```

`git checkout <commit>` also detaches `HEAD` when given a commit directly. `git switch` requires `--detach` to do that, making the intent explicit. In detached `HEAD` state, `HEAD` points directly to the commit instead of to a branch. If you make a commit and want to keep it, create a branch before switching away.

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
