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

Git warns that this is an embedded repository. It stages a **gitlink**: a pointer to the nested repository's current commit, rather than its files and history as ordinary parent-repository content. Inspect the staged entry with:

```sh
git ls-files --stage section_16_git/examples/nested-repo
```

The mode is `160000`, which identifies a gitlink.

Since you only staged it to inspect the result, unstage it with:

```sh
git reset -- section_16_git/examples/nested-repo
```

## Why a gitlink alone is not a useful shared dependency

A gitlink records the child commit ID, but the parent does not contain the child repository's objects or a URL from which to fetch them. A clone of the parent therefore cannot retrieve the nested repository's content from that pointer alone.

A proper submodule includes the gitlink and a `.gitmodules` entry with the submodule path and repository URL. Git can then fetch the pinned commit, for example with `git clone --recurse-submodules <parent-url>` or, after cloning, `git submodule update --init --recursive`. The URL must be accessible to the people who need to clone it.

For the bisect demo, the tracked template and setup script are enough to recreate a fresh local repository. The nested-repository example shows the behavior you get if you create a child repository in the parent without ignoring it or configuring it as a submodule.
