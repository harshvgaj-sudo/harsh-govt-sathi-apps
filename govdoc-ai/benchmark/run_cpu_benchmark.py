import os
import sys
import time
import json
import psutil

# Enforce strictly CPU-only execution
os.environ["CUDA_VISIBLE_DEVICES"] = ""
os.environ["PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK"] = "True"

import paddle
paddle.device.set_device('cpu')

import paddleocr
from paddleocr import PaddleOCR

def get_process_memory_mb():
    process = psutil.Process(os.getpid())
    return process.memory_info().rss / (1024 * 1024)

def run_benchmark():
    benchmark_dir = r"C:\Users\harsh\.gemini\antigravity\scratch\govdoc-ai\benchmark"
    page1_path = os.path.join(benchmark_dir, "page_1.png")
    page4_path = os.path.join(benchmark_dir, "page_4.png")

    report = {
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "environment": {
            "os": sys.platform,
            "python_version": sys.version,
            "paddle_version": paddle.__version__,
            "paddleocr_version": paddleocr.__version__,
            "device_configured": paddle.device.get_device(),
            "cpu_count_logical": psutil.cpu_count(logical=True),
            "cpu_count_physical": psutil.cpu_count(logical=False),
            "total_system_ram_mb": psutil.virtual_memory().total / (1024 * 1024),
            "available_system_ram_mb": psutil.virtual_memory().available / (1024 * 1024)
        },
        "models_audit": {
            "configured_detector": "PP-OCRv6_medium_det",
            "configured_recognizer": "devanagari_PP-OCRv5_mobile_rec",
            "configured_orientation": "PP-LCNet_x1_0_textline_ori",
            "table_structure_model_present": False,
            "table_structure_note": "No dedicated table structure recognition model (e.g. SLANet / PP-Structure) configured in this baseline. Testing text detection & recognition coordinates only."
        },
        "pages": {}
    }

    print("=== INITIALIZING CPU-ONLY DEVANAGARI PADDLEOCR ===")
    mem_before_init = get_process_memory_mb()
    t0_init = time.perf_counter()

    ocr = PaddleOCR(
        text_recognition_model_name='devanagari_PP-OCRv5_mobile_rec',
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_textline_orientation=True
    )

    t_init = time.perf_counter() - t0_init
    mem_after_init = get_process_memory_mb()
    print(f"Init Time: {t_init:.2f}s | Memory after init: {mem_after_init:.2f} MB (Delta: +{mem_after_init - mem_before_init:.2f} MB)")

    report["init_metrics"] = {
        "init_time_seconds": t_init,
        "mem_before_init_mb": mem_before_init,
        "mem_after_init_mb": mem_after_init,
        "delta_init_mb": mem_after_init - mem_before_init
    }

    # Test pages
    for page_name, img_path in [("page_1", page1_path), ("page_4", page4_path)]:
        print(f"\n=== BENCHMARKING {page_name.upper()} ({img_path}) ===")
        if not os.path.exists(img_path):
            print(f"File not found: {img_path}")
            continue

        mem_before_infer = get_process_memory_mb()
        t0 = time.perf_counter()
        
        # Run inference
        results = ocr.predict(img_path)
        
        t_infer = time.perf_counter() - t0
        mem_after_infer = get_process_memory_mb()

        # Parse extracted data
        extracted_lines = []
        raw_output_obj = None

        for res in results:
            raw_output_obj = res
            texts = res.get('rec_texts', [])
            scores = res.get('rec_scores', [])
            polys = res.get('rec_polys', [])
            boxes = res.get('rec_boxes', [])

            for i, text in enumerate(texts):
                score = float(scores[i]) if i < len(scores) else 0.0
                poly = polys[i].tolist() if i < len(polys) and hasattr(polys[i], 'tolist') else []
                box = boxes[i].tolist() if i < len(boxes) and hasattr(boxes[i], 'tolist') else []
                extracted_lines.append({
                    "line_index": i + 1,
                    "text": text,
                    "score": score,
                    "poly": poly,
                    "box": box
                })

        # Save raw page output
        raw_page_out = os.path.join(benchmark_dir, f"raw_{page_name}.json")
        with open(raw_page_out, "w", encoding="utf-8") as f:
            json.dump({
                "page": page_name,
                "input_path": img_path,
                "lines_count": len(extracted_lines),
                "extracted_lines": extracted_lines
            }, f, ensure_ascii=False, indent=2)

        page_metric = {
            "input_image": img_path,
            "inference_time_seconds": t_infer,
            "mem_before_infer_mb": mem_before_infer,
            "mem_after_infer_mb": mem_after_infer,
            "delta_infer_mb": mem_after_infer - mem_before_infer,
            "total_lines_detected": len(extracted_lines),
            "average_confidence": sum(l["score"] for l in extracted_lines) / max(len(extracted_lines), 1),
            "raw_json_saved_to": raw_page_out
        }
        report["pages"][page_name] = page_metric

        print(f"Time: {t_infer:.2f}s | Memory: {mem_after_infer:.2f} MB (Delta: +{mem_after_infer - mem_before_infer:.2f} MB) | Lines: {len(extracted_lines)}")

    # Save summary report
    summary_path = os.path.join(benchmark_dir, "benchmark_report.json")
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(f"\n=== BENCHMARK COMPLETED. REPORT SAVED TO: {summary_path} ===")

if __name__ == "__main__":
    run_benchmark()
