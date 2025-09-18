# EXTO
## EXtremely Tidy Organizer
A Node.js CLI utility that crawls a directory, tallies files by extension, and builds a mirror of symlinks grouped into per-extension folders.  

Uses [`fdir`](https://www.npmjs.com/package/fdir) for fast crawling and [`yargs`](https://www.npmjs.com/package/yargs) for argument parsing.

---

## Features

- Crawls a source folder recursively
- Tally of files by extension
- Creates an output folder containing subfolders for each extension (`jpg`, `mp4`, `__noext`, etc.)
- Mirrors source subdirectory structure inside each extension folder to avoid collisions
- Places symlinks for each file in its extension bucket
- `--dry-run` mode: lists planned folders, counts, and timing without touching the filesystem
- Optionally follow symlinks when crawling

---

## Installation

Clone this repo and install dependencies:

```bash
npm install