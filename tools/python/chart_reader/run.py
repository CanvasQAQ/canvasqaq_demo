import argparse
import csv
import json
from pathlib import Path


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--params", required=True)
    parser.add_argument("--job-dir", required=True)
    args = parser.parse_args()

    params = json.loads(Path(args.params).read_text(encoding="utf-8"))
    input_file = Path(params.get("inputFile", "tools/python/chart_reader/test_data/monthly_sales.csv")).expanduser()
    job_dir = Path(args.job_dir)
    artifacts_dir = job_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    if not input_file.exists() or not input_file.is_file():
        emit({
            "type": "error",
            "userMessage": "没有找到可读取的数据文件。",
            "detail": str(input_file)
        })
        return 2

    emit({"type": "log", "level": "info", "message": f"开始读取 {input_file.name}"})
    labels = []
    values = []

    with input_file.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        for index, row in enumerate(reader, start=1):
            labels.append(row["month"])
            values.append(float(row["sales"]))
            emit({"type": "progress", "percent": min(90, index * 15), "message": f"已读取 {index} 行"})

    result = {
        "title": "月度销售额",
        "labels": labels,
        "values": values,
        "total": sum(values),
        "average": round(sum(values) / len(values), 2) if values else 0
    }

    (job_dir / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    (artifacts_dir / "chart-data.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")

    emit({"type": "chart", "title": result["title"], "labels": labels, "values": values})
    emit({"type": "artifact", "name": "图表数据", "path": "artifacts/chart-data.json"})
    emit({"type": "result", "path": "result.json"})
    emit({"type": "progress", "percent": 100, "message": "图表数据已生成"})
    emit({"type": "done", "message": "处理完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
