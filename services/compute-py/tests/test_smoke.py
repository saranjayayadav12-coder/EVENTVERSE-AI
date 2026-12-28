"""Smoke tests verifying the Python package environment baseline."""

import eventverse_compute


def test_package_importable() -> None:
    """Confirm the package resolves and exposes its baseline version."""
    assert eventverse_compute.__version__ == "0.0.0"
