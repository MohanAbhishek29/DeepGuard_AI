"""Regression tests for verdict rules and upload handling."""
import io
import os
import shutil
import subprocess
import tempfile
import unittest
from unittest import mock

import numpy as np
from fastapi.testclient import TestClient
from PIL import Image
from PIL.PngImagePlugin import PngInfo

from backend.app.main import app
from backend.app.schemas.media import AudioEvidence, VisionEvidence
from backend.app.services import vit
from backend.app.services.correlation import correlate_video
from backend.app.services.image_analysis import analyze_image
from backend.app.services.video_analysis import analyze_video
from src.audio.feature_extractor import AudioFeatureExtractor


def _vision(status, score=None):
    return VisionEvidence(score=score, status=status, total_frames_analyzed=1,
                          suspicious_frames_detected=0, face_detected=False)


def _audio(status):
    return AudioEvidence(status=status, spectrogram_generated=False)


class TestImageRules(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.path = os.path.join(self.dir, "portrait_series.jpg")  # name must not matter
        pixels = np.random.default_rng(1).integers(0, 255, (240, 320, 3), dtype=np.uint8)
        Image.fromarray(pixels).save(self.path, "JPEG", quality=95)

    def tearDown(self):
        shutil.rmtree(self.dir)

    def _analyze(self, probability):
        with mock.patch.object(vit, "multiscale_probability", return_value=probability):
            return analyze_image(self.path)

    def test_calibrated_vit_thresholds(self):
        self.assertEqual(self._analyze(None).status, "INCONCLUSIVE")
        self.assertIsNone(self._analyze(None).score)

        genuine = self._analyze(0.15)
        self.assertEqual(genuine.status, "GENUINE")
        self.assertEqual(genuine.score, 0.15)

        just_under = self._analyze(0.49)
        self.assertEqual(just_under.status, "GENUINE")
        self.assertEqual(just_under.score, 0.49)

        synthetic = self._analyze(0.50)
        self.assertEqual(synthetic.status, "AI_GENERATED")
        self.assertEqual(synthetic.score, 0.50)

    def test_generator_metadata_decides(self):
        Image.new("RGB", (64, 64)).save(self.path, "PNG", pnginfo=self._chunk("parameters", "steps: 20"))
        self.assertEqual(self._analyze(0.01).status, "AI_GENERATED")

    def test_camera_exif_takes_priority_over_vit(self):
        exif = Image.Exif()
        exif[271] = "Apple"
        exif[272] = "iPhone 15"
        Image.new("RGB", (64, 64)).save(self.path, "JPEG", exif=exif)
        result = self._analyze(0.99)
        self.assertEqual(result.status, "GENUINE")
        self.assertIsNone(result.score)

    @staticmethod
    def _chunk(key, value):
        info = PngInfo()
        info.add_text(key, value)
        return info


@unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not installed")
class TestVideoRules(unittest.TestCase):
    def test_calibrated_video_vit_thresholds(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "clip.mp4")
            subprocess.run(
                ["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i", "testsrc=size=320x240:rate=25:duration=2",
                 "-pix_fmt", "yuv420p", path], check=True)
            with mock.patch.object(vit, "is_available", return_value=True), \
                    mock.patch.object(vit, "synthetic_probability", return_value=0.99):
                ai_result = analyze_video(path)
            with mock.patch.object(vit, "is_available", return_value=True), \
                    mock.patch.object(vit, "synthetic_probability", return_value=0.15):
                real_result = analyze_video(path)
            with mock.patch.object(vit, "is_available", return_value=False):
                unavail_result = analyze_video(path)
        self.assertEqual(ai_result.status, "AI_GENERATED")
        self.assertEqual(ai_result.score, 0.99)
        self.assertIn("99.0%", ai_result.diagnostic_metrics["neural_vit_video"])
        self.assertEqual(real_result.status, "GENUINE")
        self.assertEqual(real_result.score, 0.15)
        self.assertEqual(unavail_result.status, "INCONCLUSIVE")
        self.assertIsNone(unavail_result.score)


@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "ffmpeg not installed")
class TestAudioTags(unittest.TestCase):
    def _analyze_tone(self, handler):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "tone.m4a")
            subprocess.run(
                ["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
                 "-metadata:s:a:0", f"handler_name={handler}", path], check=True)
            return AudioFeatureExtractor().analyze(path)

    def test_word_audio_is_not_mistaken_for_udio(self):
        features = self._analyze_tone("Core Media Audio").acoustic_features
        self.assertEqual(features["container_watermark"], "No generator tag found")

    def test_generator_tag_is_flagged(self):
        result = self._analyze_tone("made with Udio")
        self.assertEqual(result.status, "AI_GENERATED")
        self.assertEqual(result.acoustic_features["container_watermark"], "udio")


class TestCorrelation(unittest.TestCase):
    def test_cloned_voice_is_classified_synthetic(self):
        result = correlate_video(_vision("GENUINE", 0.1), _audio("AI_GENERATED"))
        self.assertEqual(result.classification, "SYNTHETIC")
        self.assertTrue(result.disagreement_detected)
        self.assertIsNone(result.confidence_score)

    def test_undecided_branch_is_never_counted_as_genuine(self):
        result = correlate_video(_vision("INCONCLUSIVE"), _audio("GENUINE"))
        self.assertEqual(result.classification, "INCONCLUSIVE")


class TestFileIdValidation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_paths_outside_the_upload_folder_are_rejected(self):
        with tempfile.NamedTemporaryFile(suffix=".txt") as outside:
            for file_id in (outside.name, "../requirements.txt", ".."):
                response = self.client.post("/api/v1/analysis/start", json={"file_id": file_id})
                self.assertEqual(response.status_code, 404, file_id)

    def test_oversized_upload_is_rejected(self):
        with mock.patch("backend.app.core.config.settings.MAX_UPLOAD_SIZE_MB", 0):
            response = self.client.post("/api/v1/media/upload", files={"file": ("a.png", io.BytesIO(b"x"))})
        self.assertEqual(response.status_code, 413)


if __name__ == "__main__":
    unittest.main()
