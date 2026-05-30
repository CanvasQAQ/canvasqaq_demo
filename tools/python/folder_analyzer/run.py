import argparse
import json
import time
from pathlib import Path


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--params", required=True)
    parser.add_argument("--job-dir", required=True)
    args = parser.parse_args()

    params = json.loads(Path(args.params).read_text(encoding="utf-8"))
    input_dir = Path(params.get("inputDir", ".")).expanduser()
    include_hidden = bool(params.get("includeHidden", False))
    job_dir = Path(args.job_dir)
    artifacts_dir = job_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    if not input_dir.exists() or not input_dir.is_dir():
        emit({
            "type": "error",
            "userMessage": "所选文件夹不存在或不是有效文件夹。",
            "detail": str(input_dir)
        })
        return 2

    emit({"type": "log", "level": "info", "message": "开始扫描文件夹"})
    files = []
    all_paths = [path for path in input_dir.rglob("*") if path.is_file()]

    for index, path in enumerate(all_paths, start=1):
        if not include_hidden and any(part.startswith(".") for part in path.relative_to(input_dir).parts):
            continue

        files.append({
            "name": path.name,
            "path": str(path),
            "size": path.stat().st_size,
            "suffix": path.suffix or "none"
        })

        if index % 10 == 0 or index == len(all_paths):
            percent = 10 + int(index / max(len(all_paths), 1) * 70)
            emit({"type": "progress", "percent": percent, "message": f"已扫描 {index} 个路径"})
            time.sleep(0.02)

    result_path = artifacts_dir / "files.json"
    result_path.write_text(json.dumps(files, ensure_ascii=False, indent=2), encoding="utf-8")

    summary = {
        "totalFiles": len(files),
        "totalSize": sum(item["size"] for item in files),
        "suffixes": sorted({item["suffix"] for item in files})
    }
    (job_dir / "result.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    emit({"type": "progress", "percent": 100, "message": "扫描完成"})
    emit({"type": "table", "name": "文件清单", "path": "artifacts/files.json"})
    emit({"type": "result", "path": "result.json"})
    emit({"type": "done", "message": "处理完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
