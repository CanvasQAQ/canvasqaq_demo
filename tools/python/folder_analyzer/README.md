# Folder Analyzer Demo Tool

This demo scans a selected folder, writes a file table to `artifacts/files.json`, and writes a summary to `result.json`.

Run manually:

```bash
mkdir -p /tmp/folder-analyzer-job
python3 run.py --params sample.params.json --job-dir /tmp/folder-analyzer-job
```
