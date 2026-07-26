try:
    from ._version import __version__
except ImportError:
    # Fallback when using the package in dev mode without installing
    # in editable mode with pip. It is highly recommended to install
    # the package from a stable release or in editable mode: https://pip.pypa.io/en/stable/topics/local-project-installs/#editable-installs
    import warnings
    warnings.warn("Importing 'voicecell' outside a proper installation.")
    __version__ = "dev"


def _jupyter_labextension_paths():
    # `dest` is the federated extension directory name and MUST match the npm
    # package `name` in package.json (`jupyter-voicecell`). JupyterLab addresses
    # the extension's assets and settings schemas by that name. `src` stays
    # relative to this Python package directory (`voicecell/labextension`).
    return [{
        "src": "labextension",
        "dest": "jupyter-voicecell"
    }]
