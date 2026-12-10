"""
Reproducible evaluation runner for DeepGuard AI (Step 3).
Runs real and AI media through the same backend analysis functions used by the API,
including metadata-stripped, JPEG-recompressed, and resized variants.
"""

import argparse
import io
import json
import os
import tempfile
from pathlib import Path
from typing import Dict, List, Optional

from PIL import Image

from backend.app.services import image_analysis, video_analysis
from backend.app.services.correlation import correlate_image, correlate_video


def _strip_recompress_resize(src_path: Path, tmp_dir: Path, max_dim: int = 1024) -> Path:
    """Create a stripped, JPEG-recompressed, optionally resized copy (no EXIF)."""
    img = Image.open(src_path).convert("RGB")
    if max(img.width, img.height) > max_dim:
        img.thumbnail((max_dim, max_dim))
    out_path = tmp_dir / f"stripped_{src_path.stem}.jpg"
    img.save(out_path, "JPEG", quality=85)
    return out_path


def evaluate_image_dir(
    real_dir: Path,
    fake_dir: Path,
    include_stripped: bool = True,
    limit: Optional[int] = None,
) -> Dict:
    exts = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
    real_files = sorted([p for p in real_dir.iterdir() if p.suffix.lower() in exts])
    fake_files = sorted([p for p in fake_dir.iterdir() if p.suffix.lower() in exts])
    if limit:
        real_files = real_files[:limit]
        fake_files = fake_files[:limit]

    def _run_batch(files: List[Path], label: int) -> Dict:
        total = len(files)
        pred_ai = 0
        pred_genuine = 0
        inconclusive = 0
        unavailable = 0
        for p in files:
            ev = image_analysis.analyze_image(str(p))
            corr = correlate_image(ev)
            if corr.classification == "SYNTHETIC":
                pred_ai += 1
            elif corr.classification == "GENUINE":
                pred_genuine += 1
            elif ev.status == "UNAVAILABLE":
                unavailable += 1
            else:
                inconclusive += 1
        return {
            "label": label,
            "total": total,
            "pred_ai": pred_ai,
            "pred_genuine": pred_genuine,
            "inconclusive": inconclusive,
            "unavailable": unavailable,
        }

    orig_real = _run_batch(real_files, 0)
    orig_fake = _run_batch(fake_files, 1)

    stripped_real = stripped_fake = None
    if include_stripped:
        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            s_real = [_strip_recompress_resize(p, td_path) for p in real_files]
            s_fake = [_strip_recompress_resize(p, td_path) for p in fake_files]
            stripped_real = _run_batch(s_real, 0)
            stripped_fake = _run_batch(s_fake, 1)

    def _rates(r_res: Dict, f_res: Dict) -> Dict:
        fpr = (r_res["pred_ai"] / r_res["total"]) if r_res["total"] else 0.0
        det = (f_res["pred_ai"] / f_res["total"]) if f_res["total"] else 0.0
        tp = f_res["pred_ai"]
        fp = r_res["pred_ai"]
        fn = f_res["total"] - tp
        prec = tp / (tp + fp) if (tp + fp) else 0.0
        rec = tp / (tp + fn) if (tp + fn) else 0.0
        f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) else 0.0
        return {
            "real_total": r_res["total"],
            "fake_total": f_res["total"],
            "false_positive_rate": round(fpr, 4),
            "detection_rate": round(det, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1": round(f1, 4),
            "real_inconclusive": r_res["inconclusive"],
            "fake_inconclusive": f_res["inconclusive"],
        }

    report = {
        "originals": _rates(orig_real, orig_fake),
        "raw_counts": {"real": orig_real, "fake": orig_fake},
    }
    if stripped_real and stripped_fake:
        report["stripped_recompressed"] = _rates(stripped_real, stripped_fake)
        report["stripped_counts"] = {"real": stripped_real, "fake": stripped_fake}
    return report


def write_reports(report: Dict, out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "eval_report.json"
    md_path = out_dir / "eval_report.md"
    json_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    lines = ["# DeepGuard AI Evaluation Report", ""]
    for split_name in ("originals", "stripped_recompressed"):
        if split_name not in report:
            continue
        m = report[split_name]
        lines.extend([
            f"## {split_name}",
            f"- Real samples: {m['real_total']} | Fake samples: {m['fake_total']}",
            f"- False Positive Rate (Real flagged AI): {m['false_positive_rate']*100:.2f}%",
            f"- Detection Rate (AI caught): {m['detection_rate']*100:.2f}%",
            f"- Precision: {m['precision']:.4f} | Recall: {m['recall']:.4f} | F1: {m['f1']:.4f}",
            f"- Inconclusive (Real / Fake): {m['real_inconclusive']} / {m['fake_inconclusive']}",
            "",
        ])
    md_path.write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run DeepGuard AI image evaluation.")
    parser.add_argument("--dataset-dir", required=True, help="Root folder containing real/ and fake/ subfolders")
    parser.add_argument("--out-dir", default="evaluation/reports", help="Output directory for JSON/MD reports")
    parser.add_argument("--limit", type=int, default=None, help="Optional max samples per class")
    args = parser.parse_args()

    root = Path(args.dataset_dir)
    res = evaluate_image_dir(root / "real", root / "fake", limit=args.limit)
    write_reports(res, Path(args.out_dir))
    print(json.dumps(res, indent=2))
