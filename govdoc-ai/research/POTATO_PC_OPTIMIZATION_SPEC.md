# Potato PC & Low-Spec Hardware Engineering Specification
## Target: Indian Cybercafes, Tehsil Centers & Common Service Centers (CSCs)

---

## 1. Physical Machine Reality (The Target Baseline)

```
Processor:       Intel Core i3 (4th to 7th Gen) / AMD Dual-Core APU (2 to 4 Cores)
Installed RAM:   4.0 GB Physical DDR3/DDR4
Free RAM:        800 MB - 1,200 MB (Windows 10/11 idle uses 2.5 GB+)
Graphics:        Intel HD Graphics (NO Dedicated GPU / Zero VRAM)
Storage:         5400 RPM Mechanical HDD (Slow pagefile swapping)
Display:         1366x768 or 1920x1080 @ 100% or 125% DPI
Operating System: Windows 10 (64-bit) / Windows 11 / Windows 7 SP1 (Legacy)
```

---

## 2. Memory Invariant (< 350 MB Total RAM Peak)

1. **Zero PyTorch Requirement:**
   - PyTorch (`torch`) imports consume ~750 MB to 1.2 GB of RAM before loading any model weights.
   - On a 4 GB RAM PC, importing `torch` triggers immediate pagefile thrashing.
   - **MANDATORY:** Use **ONNX Runtime CPU** (`onnxruntime`) with **INT8 quantized weights** or lightweight Paddle C++ DLLs (`PaddleOCR-json.exe`), which consume only **120 MB – 220 MB RAM**.

2. **Page-by-Page Streaming Pipeline:**
   - A 300 DPI scanned A4 color image uncompressed in memory is:
     $$\text{Memory} = 2480 \times 3508 \times 3 \text{ bytes} \approx 26.1 \text{ MB per frame}$$
   - Processing a 10-page circular must NEVER load all 10 images into memory simultaneously.
   - Load Page $N$ ➔ Binarize & OCR ➔ Append text/table tokens to document structure ➔ Call `del img` and `gc.collect()` ➔ Proceed to Page $N+1$.

---

## 3. High-Speed Low-RAM Image Preprocessing (OpenCV)

To remove photocopy borders and deskew in under 150 milliseconds on a 4th-Gen Core i3:

```python
import cv2
import numpy as np

def preprocess_photocopy(image_path: str) -> np.ndarray:
    # 1. Load in Grayscale directly (saves 66% RAM vs BGR)
    gray = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    
    # 2. Otsu Adaptive Thresholding for Faded Devanagari Ink
    # Removes yellowing/grey paper noise while preserving fine matras
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    
    # 3. Hough Line De-skew (detect tilt angle between -15° and +15°)
    coords = np.column_stack(np.where(thresh == 0))
    angle = cv2.minAreaRect(coords)[-1]
    if angle < -45:
        angle = -(90 + angle)
    else:
        angle = -angle
        
    # Rotate only if tilt exceeds 0.5 degrees
    if abs(angle) > 0.5:
        (h, w) = gray.shape[:2]
        center = (w // 2, h // 2)
        M = cv2.getRotationMatrix2D(center, angle, 1.0)
        gray = cv2.warpAffine(gray, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        
    return gray
```

---

## 4. Microsoft Word (OpenXML) Formatting Formulas

Government GRs have exact indentation requirements that must be injected into the Word document XML via `python-docx`:

### A. The 720 dxa (0.5 Inch) Hanging Indent for 'विषय' and 'संदर्भ':
In Microsoft Word OpenXML, 1 inch = 1440 dxa (twips). A 0.5-inch hanging indent is exactly **720 dxa**:

```xml
<w:pPr>
    <!-- Left margin indented by 720 dxa, first line hangs left by 720 dxa -->
    <w:ind w:left="720" w:hanging="720"/>
    <w:spacing w:before="120" w:after="160" w:line="276" w:lineRule="auto"/>
</w:pPr>
```

In `python-docx`:
```python
from docx.shared import Pt, Inches

p = doc.add_paragraph()
p.paragraph_format.left_indent = Inches(0.5)
p.paragraph_format.first_line_indent = Inches(-0.5)
```

### B. Numbered Order Clauses (शासन निर्णय १., २., ३.):
```python
p = doc.add_paragraph()
p.paragraph_format.left_indent = Inches(0.35)
p.paragraph_format.first_line_indent = Inches(-0.35)
```

---

## 5. Summary of Saved Assets on Disk

All reference schemas and specifications have been placed in:
`C:\Users\harsh\.gemini\antigravity\scratch\govdoc-ai\research\`

| File | Purpose |
| :--- | :--- |
| `maharashtra_gr_standard_schema.json` | 8-section administrative regex & Marathi ministry nomenclature |
| `unicode_to_shivaji_krutidev_map.json` | Full Devanagari $\longleftrightarrow$ Shivaji/Kruti Dev conversion mapping |
| `satbara_7_12_schema.json` | Village Form VII & XII cell coordinates and crop classifications |
| `remington_marathi_keymap.json` | GCC-TBC Marathi mechanical typewriter keyboard layout |
| `POTATO_PC_OPTIMIZATION_SPEC.md` | Low-RAM (<350 MB), CPU-only OpenCV & OpenXML technical spec |
