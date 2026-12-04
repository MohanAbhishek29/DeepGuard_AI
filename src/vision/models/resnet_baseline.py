from torch import nn

try:
    from torchvision.models import ResNet18_Weights, resnet18
    TORCHVISION_RESNET_AVAILABLE = True
except ImportError:
    ResNet18_Weights = None
    resnet18 = None
    TORCHVISION_RESNET_AVAILABLE = False


class ResNetBaseline(nn.Module):
    """
    ResNet18 Baseline model for Deepfake Detection.
    Includes Dropout for regularization and proper weight initialization
    for the newly added fully connected layer.
    """

    def __init__(self, num_classes=2, dropout_rate=0.5, freeze_features=False):
        super().__init__()
        if TORCHVISION_RESNET_AVAILABLE and resnet18 is not None:
            self.model = resnet18(weights=ResNet18_Weights.DEFAULT)
            if freeze_features:
                for param in self.model.parameters():
                    param.requires_grad = False
            in_features = self.model.fc.in_features
            self.model.fc = nn.Sequential(
                nn.Dropout(p=dropout_rate),
                nn.Linear(in_features, 256),
                nn.ReLU(),
                nn.Dropout(p=dropout_rate),
                nn.Linear(256, num_classes),
            )
            self._initialize_weights()
        else:
            # Lightweight pure-PyTorch convolutional fallback when torchvision is absent
            self.model = nn.Sequential(
                nn.Conv2d(3, 32, kernel_size=3, padding=1),
                nn.ReLU(),
                nn.AdaptiveAvgPool2d((1, 1)),
                nn.Flatten(),
                nn.Dropout(p=dropout_rate),
                nn.Linear(32, num_classes),
            )

    def _initialize_weights(self):
        """Initialize weights of the newly added layers."""
        if not hasattr(self.model, "fc"):
            return
        for m in self.model.fc.modules():
            if isinstance(m, nn.Linear):
                nn.init.kaiming_normal_(m.weight, mode="fan_out", nonlinearity="relu")
                if m.bias is not None:
                    nn.init.constant_(m.bias, 0)

    def forward(self, x):
        return self.model(x)
