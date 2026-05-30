# Python Tool Contract

Every Python tool must expose this command shape:

```bash
python3 run.py --params /absolute/path/params.json --job-dir /absolute/path/job
```

`params.json` contains renderer-provided user input. The script writes JSON Lines events to stdout. Detailed outputs should be written into `job-dir`.

## Required Arguments

- `--params`: absolute path to the input JSON file.
- `--job-dir`: absolute path to the current job workspace.

## Event Types

```json
{"type":"log","level":"info","message":"Starting"}
{"type":"progress","percent":50,"message":"Halfway"}
{"type":"artifact","name":"Report","path":"artifacts/report.xlsx"}
{"type":"table","name":"Rows","path":"artifacts/rows.json"}
{"type":"chart","title":"Monthly Sales","labels":["Jan","Feb"],"values":[120,180]}
{"type":"result","path":"result.json"}
{"type":"done","message":"Completed"}
```

Use relative paths for files inside `job-dir`.

## Error Events

```json
{"type":"error","userMessage":"No supported files were found.","detail":"Expected .csv or .xlsx"}
```

`userMessage` is shown to non-technical users. `detail` is for debugging.

## Manual Debugging

```bash
mkdir -p /tmp/my-tool-job
python3 tools/python/my_tool/run.py --params tools/python/my_tool/sample.params.json --job-dir /tmp/my-tool-job
```

The GUI contract is valid when the command prints parseable JSON Lines and writes outputs to the job directory.
