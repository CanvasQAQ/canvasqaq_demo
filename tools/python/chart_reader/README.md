# Chart Reader Demo Tool

This demo reads `test_data/monthly_sales.csv`, emits a `chart` event for the renderer, and writes chart data to `result.json`.

Run manually:

```bash
mkdir -p /tmp/script-gui-chart-reader
python3 run.py --params sample.params.json --job-dir /tmp/script-gui-chart-reader
```
