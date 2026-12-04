# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.media_probe
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""Container metadata probing shared by the audio and video branches."""
import json
import logging
import re
import subprocess
from dataclasses import dataclass
from typing import Optional, Pattern

logger = logging.getLogger(__name__)


@dataclass
class MediaProbe:
    duration: float
    has_audio_stream: bool
    tag_text: str  # lower-cased "key:value" pairs from the container and its streams


def probe_media(path: str) -> Optional[MediaProbe]:
    """Returns None when ffprobe is missing or cannot read the file."""
    cmd = ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", path]
    try:
        res = subprocess.run(cmd, capture_output=True, timeout=10)
        if res.returncode != 0:
            return None
        data = json.loads(res.stdout.decode("utf-8", errors="ignore"))
        fmt = data.get("format", {})
        streams = data.get("streams", [])
        tags = list(fmt.get("tags", {}).items())
        for stream in streams:
            tags.extend(stream.get("tags", {}).items())
        return MediaProbe(
            duration=float(fmt.get("duration") or 0.0),
            has_audio_stream=any(s.get("codec_type") == "audio" for s in streams),
            tag_text=" ".join(f"{k}:{v}" for k, v in tags).lower(),
        )
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        logger.warning("ffprobe failed for %s: %s", path, exc)
        return None


def whole_word_pattern(words) -> Pattern[str]:
    """Matches any of `words` only when not embedded in a longer word ("udio" must not match "audio")."""
    alternatives = "|".join(re.escape(w) for w in words)
    return re.compile(rf"(?<![a-z])(?:{alternatives})(?![a-z])")
