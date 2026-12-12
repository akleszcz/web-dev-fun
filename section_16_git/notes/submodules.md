# Nested repositories and submodules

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

The parent reports the untracked `examples/` directory, for example:

```text
?? section_16_git/examples/
```

> **Note:** `git status --short` uses a compact status format. The two `?` characters indicate that the path is untracked by the parent repository.

## Stage the nested repository

Run:

```sh
git add section_16_git/examples/nested-repo
```

Git warns that this is an embedded repository. `git add` puts a special entry in the parent index with mode `160000` and the nested repository's current commit ID. Git calls this kind of tree/index entry a **gitlink**. When committed, the entry is written to the parent tree. The parent records which commit it expects the nested repository to be checked out at; it does not store the nested repository's files or history as ordinary parent-repository content.

Inspect the staged entry with:

```sh
git ls-files --stage section_16_git/examples/nested-repo
```

`git ls-files --stage` shows entries from the index (staging area), including each entry's mode, object ID, and stage number. Its output has this form:

```text
<mode> <object-id> <stage> <path>
```

For this example, the mode is `160000`, the object ID is the nested repository's commit, and the stage is normally `0`:

```text
160000 <child-commit-id> 0 section_16_git/examples/nested-repo
```

Common index modes are:

| Mode | Meaning |
| --- | --- |
| `100644` | Regular, non-executable file |
| `100755` | Executable file |
| `120000` | Symbolic link |
| `160000` | Gitlink to a commit in a nested repository/submodule |

Directories are not normally separate index entries; Git records their files. The stage number is usually `0`. During a merge conflict, the index can hold stages `1` (common ancestor), `2` (ours), and `3` (theirs) for a path. See the [`git ls-files` documentation](https://git-scm.com/docs/git-ls-files) for its output format and options.

Since you only staged it to inspect the result, unstage it with:

```sh
git reset -- section_16_git/examples/nested-repo
```

## Why a gitlink alone is not a useful shared dependency

A gitlink records the child commit ID, but the parent does not contain the child repository's objects or a URL from which to fetch them. A clone of the parent therefore cannot retrieve the nested repository's content from that pointer alone. Git's [submodule overview](https://git-scm.com/docs/gitsubmodules) describes the gitlink as the commit the superproject expects the submodule to be at.

A proper submodule includes the gitlink and a `.gitmodules` entry with the submodule path and repository URL. Git can then fetch the pinned commit, for example with `git clone --recurse-submodules <parent-url>` or, after cloning, `git submodule update --init --recursive`. The URL must be accessible to the people who need to clone it.

## Add an existing repository as a submodule

From the root of `web-dev-fun`, add the public `git-demo-submodule` repository at a path under `section_16_git/examples/`:

```sh
git submodule add git@github.com:annakleszcz/git-demo-submodule.git section_16_git/examples/git-demo-submodule
```

The SSH URL works if GitHub SSH authentication is configured. For a public repository, its HTTPS URL can be used instead:

```sh
git submodule add https://github.com/annakleszcz/git-demo-submodule.git section_16_git/examples/git-demo-submodule
```

The optional path is the complete destination path, relative to the parent repository. Here the checkout directory is `section_16_git/examples/git-demo-submodule`: the source repository's name remains the final path segment, while the parent path places it under `section_16_git/examples/`. If a different final directory name is desired, include that name explicitly, for example:

```sh
git submodule add git@github.com:annakleszcz/git-demo-submodule.git section_16_git/examples/submodule-playground
```

If the path is omitted, Git derives the directory name from the repository URL. Run from the root of `web-dev-fun`, this would create `git-demo-submodule/` at the root:

```sh
git submodule add git@github.com:annakleszcz/git-demo-submodule.git
```

The path also serves as the submodule's logical name by default. If added at the current path from scratch, `.gitmodules` would use `section_16_git/examples/git-demo-submodule` as the section name and path, while the URL still contains `git-demo-submodule.git`:

```ini
[submodule "section_16_git/examples/git-demo-submodule"]
    path = section_16_git/examples/git-demo-submodule
    url = git@github.com:annakleszcz/git-demo-submodule.git
```

In this working example, the submodule was first added at `section_16_git/examples/submodule-playground` and then moved with `git mv` to `section_16_git/examples/git-demo-submodule`. Git updated the `.gitmodules` path but kept the original logical name, so the current section name remains `section_16_git/examples/submodule-playground`. This is allowed: the logical name and path are separate values.

`git submodule add` clones the child repository into the destination path and stages the parent-repository changes: `.gitmodules` and a gitlink at `section_16_git/examples/git-demo-submodule`. Check the parent repository's status with:

```sh
git status --short
```

To see the submodule's current commit and whether its checkout matches the parent repository's recorded commit, run:

```sh
git submodule status -- section_16_git/examples/git-demo-submodule
```

To inspect the exact gitlink staged in the parent index, run:

```sh
git ls-files --stage -- section_16_git/examples/git-demo-submodule
```

The output includes mode `160000` and the commit ID that the parent will record when committed. A submodule commit is pinned by the parent gitlink; the parent does not track the child's files as ordinary files.
