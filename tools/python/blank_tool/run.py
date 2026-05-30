import argparse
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
    job_dir = Path(args.job_dir)
    (job_dir / "artifacts").mkdir(parents=True, exist_ok=True)

    emit({"type": "log", "level": "info", "message": f"收到参数: {params}"})
    emit({"type": "progress", "percent": 100, "message": "模板任务完成"})
    emit({"type": "done", "message": "模板任务完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
