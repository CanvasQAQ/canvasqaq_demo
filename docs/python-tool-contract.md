# Python 工具契约

每个 Python 工具都应该遵守同一套输入输出约定。这样 Electron 主进程可以用统一方式启动、取消、记录日志和展示结果。

## 命令入口

每个工具都暴露一个 `run.py`：

```bash
python3 run.py --params /absolute/path/params.json --job-dir /absolute/path/job
```

参数含义：

- `--params`：前端参数 JSON 文件路径，由 Electron 写入。
- `--job-dir`：本次运行的 job 工作目录，Python 应把结果文件写到这里。

## params.json

示例：

```json
{
  "inputFile": "tools/python/chart_reader/test_data/cell_viability_assay.csv"
}
```

前端传入什么字段，由具体工具页面决定。

## stdout 事件流

Python 通过 stdout 输出 JSON Lines。每一行是一个完整 JSON 对象：

```json
{"type":"log","level":"info","message":"开始读取数据"}
{"type":"progress","percent":50,"message":"处理到一半"}
{"type":"done","message":"处理完成"}
```

不要在同一行输出多个 JSON，也不要把普通 print 混在结构化事件中。确实需要调试输出时，建议使用 `log` 事件。

## 基础事件

```json
{"type":"log","level":"info","message":"Starting"}
{"type":"progress","percent":50,"message":"Halfway"}
{"type":"artifact","name":"Report","path":"artifacts/report.xlsx"}
{"type":"table","name":"Rows","path":"artifacts/rows.json"}
{"type":"result","path":"result.json"}
{"type":"done","message":"Completed"}
```

文件路径建议使用相对 `job-dir` 的路径，例如 `artifacts/report.xlsx`。

## 科研图表事件

箱线图：

```json
{"type":"boxplot","title":"Distribution","groups":[{"label":"Control","min":1,"q1":2,"median":3,"q3":4,"max":5}]}
```

折线图：

```json
{"type":"line-chart","title":"Trend","xLabels":["0h","24h"],"series":[{"name":"Control","values":[98.2,96.1]}]}
```

扇形图：

```json
{"type":"pie-chart","title":"Cohort","slices":[{"label":"Control","value":12},{"label":"Treatment","value":12}]}
```

Pivot 表：

```json
{"type":"pivot-table","title":"Mean Table","rows":["Control"],"columns":["0h","24h"],"values":[[98.2,96.1]]}
```

## 错误事件

```json
{
  "type": "error",
  "userMessage": "没有找到可处理的数据文件。",
  "detail": "Expected .csv or .xlsx"
}
```

- `userMessage` 给非技术用户看，要写清楚发生了什么。
- `detail` 给开发者排查问题，可以包含更技术的细节。

## 手动调试

```bash
mkdir -p /tmp/my-tool-job
python3 tools/python/my_tool/run.py \
  --params tools/python/my_tool/sample.params.json \
  --job-dir /tmp/my-tool-job
```

手动调试时重点检查：

```text
/tmp/my-tool-job/result.json
/tmp/my-tool-job/artifacts/
```

