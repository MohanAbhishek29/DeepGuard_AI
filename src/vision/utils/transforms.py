import numpy as np
import torch

try:
    import albumentations as A
    from albumentations.pytorch import ToTensorV2
    ALBUMENTATIONS_AVAILABLE = True
except ImportError:
    A = None
    ToTensorV2 = None
    ALBUMENTATIONS_AVAILABLE = False


def get_train_transforms():
    if ALBUMENTATIONS_AVAILABLE and A is not None and ToTensorV2 is not None:
        return A.Compose(
            [
                A.HorizontalFlip(p=0.5),
                A.RandomBrightnessContrast(p=0.2),
                A.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
                ToTensorV2(),
            ]
        )

    def _fallback_transform(image: np.ndarray):
        arr = image.astype(np.float32) / 255.0
        mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
        std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
        arr = (arr - mean) / std
        tensor = torch.from_numpy(arr.transpose(2, 0, 1))
        return {"image": tensor}

    return _fallback_transform
