import csv
import matplotlib.pyplot as plt
from pathlib import Path

base_dir = Path(__file__).resolve().parent.parent
csv_path = base_dir / "Docs" / "ganeswara" / "benchmark_results.csv"
output_path = base_dir / "Docs" / "ganeswara" / "benchmark_comparison.png"

methods = []
runtimes = []

with open(csv_path, "r", encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)
    for row in reader:
        methods.append(row["Method"])
        runtimes.append(float(row["Median_Runtime_Milliseconds"]))

plt.figure(figsize=(8, 5))
bars = plt.bar(methods, runtimes)

plt.title("Finite Difference vs PINN Inference Runtime")
plt.ylabel("Median Execution Time (milliseconds)")
plt.xlabel("Method")

for bar, value in zip(bars, runtimes):
    plt.text(
        bar.get_x() + bar.get_width() / 2,
        bar.get_height(),
        f"{value:.2f} ms",
        ha="center",
        va="bottom"
    )

plt.tight_layout()
plt.savefig(output_path, dpi=300)
plt.close()

print(f"Chart saved: {output_path}")
