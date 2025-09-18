# EXTO
## EXtremely Tidy Organizer

A powerful Node.js command-line tool that organizes files by their extensions, creating a clean directory structure with symbolic links that preserve the original file hierarchy.

## What EXTO Does

EXTO crawls through a source directory, analyzes all files by their extensions, and creates an organized output structure where:
- Each file extension gets its own folder
- Files are symlinked (not copied) to preserve disk space
- The original directory structure is maintained within each extension folder
- Files without extensions are grouped in a `__noext` folder

## Features

- **Fast file crawling** using the `fdir` library
- **Symbolic links** to preserve disk space and maintain original files
- **Dry run mode** to preview operations before execution
- **Extension normalization** (case-insensitive, handles files with/without dots)
- **Safe symlink creation** that won't overwrite existing files
- **Performance timing** to track operation speed
- **Flexible symlink following** option

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd exto

# Install dependencies
npm install

# Make the script executable (optional, for direct execution)
chmod +x index.js
```

## Usage

### Basic Syntax

```bash
node index.js --src <source-directory> --out <output-directory> [options]
```

### Required Arguments

- `--src <directory>`: Source directory to crawl and organize
- `--out <directory>`: Output directory where extension folders will be created

### Optional Arguments

- `--dry-run`: Preview the operation without creating any files or folders
- `--follow-symlinks`: Follow symbolic links when crawling (default: false)
- `--help`: Display help information

## Example Commands

### 1. Basic Organization

Organize all files in your Downloads folder by extension:

```bash
node index.js --src ~/Downloads --out ~/Downloads-organized
```

This will create a structure like:
```
~/Downloads-organized/
├── jpg/
│   ├── vacation-photo1.jpg
│   └── vacation-photo2.jpg
├── pdf/
│   ├── documents/
│   │   └── report.pdf
│   └── manual.pdf
├── txt/
│   └── notes.txt
└── __noext/
    └── README
```

### 2. Dry Run Preview

See what EXTO would do without actually creating any files:

```bash
node index.js --src ~/Documents --out ~/Documents-organized --dry-run
```

Output example:
```
Dry run: planning symlink buckets for 1247 files from:
  /Users/username/Documents
into:
  /Users/username/Documents-organized

pdf           -> /Users/username/Documents-organized/pdf  (342 files)
jpg           -> /Users/username/Documents-organized/jpg  (156 files)
docx          -> /Users/username/Documents-organized/docx  (89 files)
txt           -> /Users/username/Documents-organized/txt  (45 files)
png           -> /Users/username/Documents-organized/png  (23 files)
__noext       -> /Users/username/Documents-organized/__noext  (12 files)

Would create 6 extension folders. Elapsed (dry): 15.23 ms
```

### 3. Following Symlinks

If your source directory contains symbolic links and you want to include the files they point to:

```bash
node index.js --src ~/Projects --out ~/Projects-organized --follow-symlinks
```

### 4. Organizing a Development Project

Organize a messy project directory:

```bash
node index.js --src ./my-project --out ./my-project-organized --dry-run
```

### 5. Large Directory Organization

For large directories, always start with a dry run:

```bash
# Preview first
node index.js --src /path/to/large/directory --out /path/to/organized --dry-run

# If satisfied, run for real
node index.js --src /path/to/large/directory --out /path/to/organized
```

## How It Works

1. **File Discovery**: Uses `fdir` to recursively crawl the source directory
2. **Extension Analysis**: Groups files by their extensions (case-insensitive)
3. **Directory Structure**: Creates extension-specific folders in the output directory
4. **Symlink Creation**: Creates symbolic links that preserve the original directory structure
5. **Safety Checks**: Won't overwrite existing files, only replaces existing symlinks

## Extension Handling

- **Case Insensitive**: `.JPG`, `.jpg`, and `.Jpg` all go to the same `jpg/` folder
- **Dot Handling**: Files with extensions like `.config` become `config/` folder
- **No Extension**: Files without extensions go to `__noext/` folder
- **Special Characters**: Extensions are normalized for safe folder names

## Performance

EXTO is designed for speed:
- Uses efficient file crawling with `fdir`
- Minimal memory footprint
- Fast symlink creation
- Built-in timing to measure performance

Example performance on a directory with 10,000 files:
```
Done. Bucketed 10000 files into 15 extension folders at:
  /path/to/output
Elapsed: 245.67 ms
```

## Safety Features

- **Dry Run Mode**: Always preview before executing
- **Non-destructive**: Only creates symlinks, never moves or copies files
- **Safe Overwrites**: Won't overwrite existing files, only replaces symlinks
- **Error Handling**: Graceful error handling with informative messages

## Use Cases

- **File Organization**: Organize messy download folders
- **Project Cleanup**: Organize development projects by file type
- **Media Management**: Group photos, videos, and documents
- **Archive Organization**: Organize backup directories
- **Development**: Quickly find files of specific types in large codebases

## Requirements

- Node.js 20.19.0 or higher
- Unix-like operating system (Linux, macOS)
- Write permissions to the output directory

## Dependencies

- `fdir`: Fast directory crawling
- `yargs`: Command-line argument parsing

## License

The Unlicense - Feel free to use, modify, and distribute.
