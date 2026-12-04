import unittest

from src.audio.feature_extractor import AudioFeatureExtractor
from src.speech.transcriber import SpeechTranscriber


class TestMultimodalBranches(unittest.TestCase):
    def test_missing_audio_is_not_reported_as_genuine(self):
        result = AudioFeatureExtractor().analyze("non_existent_dummy_audio.wav")
        self.assertEqual(result.status, "UNAVAILABLE")
        self.assertIsNone(result.score)

    def test_missing_media_yields_no_transcript(self):
        result = SpeechTranscriber().transcribe("non_existent_dummy_media.mp4")
        self.assertEqual(result.status, "UNAVAILABLE")
        self.assertEqual(result.transcript, "")


if __name__ == "__main__":
    unittest.main()
