# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.pixel_signals
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""Pixel measurements shared by the image and video branches."""
from typing import Optional, Tuple

import cv2
import numpy as np


def fft_high_low_ratio(gray: np.ndarray) -> float:
    """Mean log-magnitude outside radius 64 divided by that inside, on a 256x256 resize."""
    small = cv2.resize(gray, (256, 256))
    spectrum = np.fft.fftshift(np.fft.fft2(small))
    magnitude = 20 * np.log(np.abs(spectrum) + 1e-8)
    normalised = cv2.normalize(magnitude, None, 0, 255, cv2.NORM_MINMAX)
    y, x = np.ogrid[:256, :256]
    outer = (x - 128) ** 2 + (y - 128) ** 2 > 64 ** 2
    return float(np.mean(normalised[outer]) / (np.mean(normalised[~outer]) + 1e-6))


def laplacian_variance(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def largest_face(gray: np.ndarray) -> Optional[Tuple[np.ndarray, float, float]]:
    """
    Returns (face_pixels, face_laplacian, seam_ratio) for the largest face, or None.
    seam_ratio is the sharpness of the padded face region relative to the face itself.
    """
    cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = cascade.detectMultiScale(gray, 1.1, 4)
    if len(faces) == 0:
        return None
    x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
    face = gray[y:y + h, x:x + w]
    face_lap = laplacian_variance(face)
    pad = int(h * 0.12)
    border = gray[max(0, y - pad):y + h + pad, max(0, x - pad):x + w + pad]
    return face, face_lap, laplacian_variance(border) / (face_lap + 1e-6)
