# Nested repositories and submodules

The shell commands use POSIX syntax. On Windows, run them in Git Bash or WSL.

## Create the example repository

From the root of `web-dev-fun`, run these commands to create the nested repository. They assume `section_16_git/examples/nested-repo/` does not already exist:

```sh
mkdir -p section_16_git/examples/nested-repo
cat > section_16_git/examples/nested-repo/README.md <<'EOF'
# Nested repository demo

This directory is its own Git repository, separate from `web-dev-fun`. Its parent repository does not track this file as ordinary content.
EOF

git -C section_16_git/examples/nested-repo init -b main
git -C section_16_git/examples/nested-repo config user.name "Git Tech Talk Demo"
git -C section_16_git/examples/nested-repo config user.email "git-demo@example.invalid"
git -C section_16_git/examples/nested-repo add README.md
git -C section_16_git/examples/nested-repo commit -m "Create nested repository demo"
```

> **Note:** `git -C <path> <command>` runs the Git command as if you had changed into `<path>` first, without changing your shell's current directory. Here, it makes the `init`, `config`, `add`, and `commit` commands apply to the nested repository.

## Before staging it in the parent

From the root of `web-dev-fun`, run:

```sh
git status --short
```

The parent reports the untracked `examples/` directory:

```text
?? section_16_git/examples/
```

> **Note:** `git status --short` uses a compact status format. The two `?` characters indicate that the path is untracked by the parent repository.

## Stage the nested repository

Run:

```sh
git add section_16_git/examples/nested-repo
```

Git warns that this is an embedded repository. The parent index gets a gitlink (mode `160000`) pointing to the nested repository's current commit. When committed, the gitlink is written to the parent tree; the parent records the expected child commit, not the nested repository's files or history as ordinary parent-repository content. See [Inspect the index and trees with `git ls-files` and `git ls-tree`](git-ls-files-and-tree.md) for how to inspect the gitlink.

Inspect the staged entry with:

```sh
git ls-files --stage section_16_git/examples/nested-repo
```

`git ls-files --stage` shows the gitlink from the parent index. The [command reference](git-ls-files-and-tree.md) explains the output fields.

Since you only staged it to inspect the result, unstage it with:

```sh
git reset -- section_16_git/examples/nested-repo
```

## Why a gitlink alone is not a useful shared dependency

A gitlink records the child commit ID, but the parent does not contain the child repository's objects or a URL from which to fetch them. A clone of the parent therefore cannot retrieve the nested repository's content from that pointer alone. Git's [submodule overview](https://git-scm.com/docs/gitsubmodules) describes the gitlink as the commit the superproject expects the submodule to be at.

A proper submodule includes the gitlink and a `.gitmodules` entry with the submodule path and repository URL. Git can then fetch the pinned commit, for example when cloning:

```sh
git clone --recurse-submodules <parent-url>
```

Or, after cloning, initialize and update the submodules with:

```sh
git submodule update --init --recursive
```

In `git clone`, `--recurse-submodules` initializes and clones the submodules, checking them out at the commits recorded by the parent, including nested submodules. For an existing clone, `git submodule update --init --recursive` does the corresponding setup: `--init` initializes uninitialized submodules, and `--recursive` also updates submodules nested inside them. Git documents the clone option as equivalent to running the update command after cloning ([`git clone`](https://git-scm.com/docs/git-clone), [`git submodule`](https://git-scm.com/docs/git-submodule)).

The URL must be accessible to the people who need to clone it.

## Add an existing repository as a submodule

From the root of `web-dev-fun`, add the public `git-demo-submodule` repository:

```sh
git submodule add git@github.com:annakleszcz/git-demo-submodule.git section_16_git/examples/git-demo-submodule
```

The SSH URL requires GitHub SSH authentication. Since the repository is public, you can use its HTTPS URL instead if needed: `https://github.com/annakleszcz/git-demo-submodule.git`.

The optional path is the destination relative to the parent repository. Its final component names the checkout directory; by default, Git uses the full path as the submodule's logical name in `.gitmodules`. If you omit the path, Git derives the directory name from the repository URL and places it in the current directory. `git submodule add` clones the repository and stages a gitlink plus the `.gitmodules` entry.

> **Note:** Unless you specify a branch with `-b <branch>`, adding a submodule starts it at the tip of the remote's default branch (remote `HEAD`) available when Git clones it. The parent then pins that exact commit in its gitlink; later commits on the branch do not update the submodule automatically. See [`git submodule add`](https://git-scm.com/docs/git-submodule).

> **Note:** In a submodule checkout, `<submodule-path>/.git` is a text file pointing to the submodule's Git directory, normally under the parent's `.git/modules/`. You can inspect it with `cat section_16_git/examples/git-demo-submodule/.git`. VS Code hides `.git` entries in the Explorer by default; to reveal the file, open Settings, search for `files.exclude`, and remove or disable the `**/.git` pattern. This only changes whether the entry is shown in the Explorer.

Check the parent repository's status with:

```sh
git status --short
```

To see the checked-out commit and whether it matches the parent repository's pin, run:

```sh
git submodule status -- section_16_git/examples/git-demo-submodule
```

To inspect the gitlink and commit ID recorded in the parent index, run:

```sh
git ls-files --stage -- section_16_git/examples/git-demo-submodule
```

The output includes mode `160000` and the commit ID currently recorded in the parent index: the pin the next parent commit will record. When updating an existing submodule, compare a staged pin with the current parent commit using `git ls-tree HEAD -- section_16_git/examples/git-demo-submodule`. A newly added submodule has no entry in `HEAD` yet. See the [command reference](git-ls-files-and-tree.md) for how to read both outputs.

Commit the staged submodule addition before continuing:

```sh
git commit -m "Add Git demo submodule"
```

## Push a parent commit that points to an unpublished submodule commit

This demo shows that the parent repository can record and publish a submodule commit that has not been pushed to the submodule's remote. Use temporary branches in both repositories so the demo leaves `web-dev-fun`'s `master` branch and `git-demo-submodule`'s `main` branch untouched. Run the commands from the root of `web-dev-fun`.

Create a temporary branch in the parent, then a separate branch in the submodule:

```sh
git switch -c unpublished-submodule-commit
git -C section_16_git/examples/git-demo-submodule switch -c unpublished-commit
```

Make a small edit in the submodule and commit it there. For example:

```sh
printf '\nLocal-only commit for the unpublished-submodule demo.\n' >> section_16_git/examples/git-demo-submodule/README.md
git -C section_16_git/examples/git-demo-submodule add README.md
git -C section_16_git/examples/git-demo-submodule commit -m "Add unpublished demo commit"
```

Do not push the submodule branch. Back in the parent, `git status --short` should show that the submodule has a new commit. Stage and commit the updated gitlink, then push only the parent branch:

```sh
git add section_16_git/examples/git-demo-submodule
git commit -m "Point submodule at unpublished commit"
git push --no-recurse-submodules -u origin unpublished-submodule-commit
```

By default, `git push` does not recurse into submodules. Setting `push.recurseSubmodules=on-demand` makes Git try to push needed submodule commits first; `check` instead aborts if a needed commit is unavailable from a submodule remote. If `push.recurseSubmodules` is unset, `submodule.recurse=true` also makes a push use `on-demand`. This demo uses `--no-recurse-submodules` to override those settings and keep the child commit unpublished. See Git's [`git push` documentation](https://git-scm.com/docs/git-push) for these options.

The parent commit is now on GitHub, and its gitlink points to the new submodule commit. Follow the submodule commit link in the parent repository: because that child commit was not pushed, GitHub cannot find it in the submodule repository and shows it as unavailable. If someone clones this parent branch and initializes the submodule, Git cannot fetch the pinned commit from the submodule remote.

To clean up after the demo, switch back to the parent branch you started from, remove the temporary parent branch from GitHub, and restore the submodule to the commit recorded there:

```sh
git switch <original-parent-branch>
git push origin --delete unpublished-submodule-commit
git submodule update --init -- section_16_git/examples/git-demo-submodule
```

Optionally delete the local branches after returning the submodule to the parent's pinned commit:

```sh
git branch -D unpublished-submodule-commit
git -C section_16_git/examples/git-demo-submodule branch -D unpublished-commit
```

## Remove a submodule and reset the demo

From the root of `web-dev-fun`, remove the submodule from the parent repository with:

```sh
git rm -- section_16_git/examples/git-demo-submodule
```

This stages removal of the gitlink and its `.gitmodules` entry and removes the submodule's working directory. Commit the parent-repository change to record the removal:

```sh
git commit -m "Remove demo submodule"
```

`git rm` changes only the parent repository; it does not delete the child repository on GitHub.

Separately, Git retains the child's local Git data under the parent's `.git/modules/`, allowing earlier parent commits to check it out. See Git's [submodule removal documentation](https://git-scm.com/docs/gitsubmodules#_removing_a_submodule).

### Check out an earlier parent commit that has the submodule

After committing the removal, use `git log --oneline -- section_16_git/examples/git-demo-submodule` to find an earlier parent commit that still contains the submodule. Check it out and update the submodule:

```sh
git switch --detach <commit-that-has-the-submodule>
git submodule update --init -- section_16_git/examples/git-demo-submodule
```

`git switch --detach` checks out that commit without attaching `HEAD` to a branch. See [Git checkout, switch, and restore](git-checkout-switch-restore.md) for how `git switch` compares with `git checkout`.

The earlier parent commit contains the gitlink and `.gitmodules` entry. Since `git rm` did not clear the submodule's Git directory, Git can reuse its local data to check out the pinned child commit. After the demo, remove the local working copy while keeping that data, then return to the branch with the removal commit:

```sh
git submodule deinit -- section_16_git/examples/git-demo-submodule
git switch -
```

To repeat the add demo from a completely fresh local checkout, also remove that cached Git directory after removing the submodule from the parent:

```sh
rm -rf .git/modules/section_16_git/examples/git-demo-submodule
```

This is the module name created by the `git submodule add` command above. Remove only this directory, not the entire `.git/modules/` directory. This deletes the local submodule history and data; the next `git submodule add` will clone it again from GitHub.
