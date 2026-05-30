import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def mean(values):
    return round(sum(values) / len(values), 2) if values else 0


def quantile(sorted_values, position):
    if not sorted_values:
        return 0
    index = (len(sorted_values) - 1) * position
    lower = int(index)
    upper = min(lower + 1, len(sorted_values) - 1)
    weight = index - lower
    return round(sorted_values[lower] * (1 - weight) + sorted_values[upper] * weight, 2)


def box_stats(label, values):
    sorted_values = sorted(values)
    return {
        "label": label,
        "min": round(sorted_values[0], 2),
        "q1": quantile(sorted_values, 0.25),
        "median": quantile(sorted_values, 0.5),
        "q3": quantile(sorted_values, 0.75),
        "max": round(sorted_values[-1], 2),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--params", required=True)
    parser.add_argument("--job-dir", required=True)
    args = parser.parse_args()

    params = json.loads(Path(args.params).read_text(encoding="utf-8"))
    input_file = Path(params.get("inputFile", "tools/python/chart_reader/test_data/cell_viability_assay.csv")).expanduser()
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

    emit({"type": "log", "level": "info", "message": f"开始读取科研数据文件 {input_file.name}"})
    rows = []

    with input_file.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        for index, row in enumerate(reader, start=1):
            rows.append({
                "sample_id": row["sample_id"],
                "group": row["group"],
                "timepoint": row["timepoint"],
                "replicate": int(row["replicate"]),
                "viability": float(row["viability"]),
            })
            if index % 6 == 0:
                emit({"type": "progress", "percent": min(70, index * 2), "message": f"已读取 {index} 行"})

    group_values = defaultdict(list)
    timepoint_values = defaultdict(lambda: defaultdict(list))
    for row in rows:
        group_values[row["group"]].append(row["viability"])
        timepoint_values[row["group"]][row["timepoint"]].append(row["viability"])

    groups = sorted(group_values.keys())
    timepoints = ["0h", "24h", "48h"]
    boxplot = [box_stats(group, group_values[group]) for group in groups]
    line_series = [
        {
            "name": group,
            "values": [mean(timepoint_values[group][timepoint]) for timepoint in timepoints],
        }
        for group in groups
    ]
    pie_slices = [{"label": group, "value": len(group_values[group])} for group in groups]
    pivot_values = [
        [mean(timepoint_values[group][timepoint]) for timepoint in timepoints]
        for group in groups
    ]

    result = {
        "title": "细胞活性实验分析",
        "boxplot": boxplot,
        "lineChart": {
            "xLabels": timepoints,
            "series": line_series,
        },
        "pieChart": pie_slices,
        "pivotTable": {
            "rows": groups,
            "columns": timepoints,
            "values": pivot_values,
        },
        "sampleCount": len(rows),
    }

    (job_dir / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    (artifacts_dir / "research-chart-data.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")

    emit({"type": "boxplot", "title": "各处理组细胞活性分布", "groups": boxplot})
    emit({"type": "line-chart", "title": "不同时间点平均细胞活性", "xLabels": timepoints, "series": line_series})
    emit({"type": "pie-chart", "title": "样本分组占比", "slices": pie_slices})
    emit({"type": "pivot-table", "title": "平均细胞活性 Pivot 表", "rows": groups, "columns": timepoints, "values": pivot_values})
    emit({"type": "artifact", "name": "科研图表数据", "path": "artifacts/research-chart-data.json"})
    emit({"type": "result", "path": "result.json"})
    emit({"type": "progress", "percent": 100, "message": "科研图表数据已生成"})
    emit({"type": "done", "message": "处理完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
