"""Current user-granted scope; change only after explicit user authorization."""
PROTOTYPE_WRITES_PAUSED = False
# Direct shell mutations remain guarded; reviewed frontend patches use the
# generic prototype boundary below. This is not a semantic effects classifier.
from pathlib import Path

FRONTEND_SUFFIXES = frozenset({'.html', '.css', '.js', '.jsx', '.ts', '.tsx', '.json', '.svg'})
SERVICE_PARTS = frozenset({'server', 'servers', 'api', 'backend', 'migrations', 'node_modules', 'dist', '.git'})


def local_frontend_path(path, root):
    product = (Path(root) / 'docs/产品视觉交互设计/交互原型').resolve()
    target = Path(path).resolve()
    if not target.is_relative_to(product):
        return False
    relative = target.relative_to(product)
    if any(part.lower() in SERVICE_PARTS for part in relative.parts):
        return False
    return (target.suffix.lower() in FRONTEND_SUFFIXES and
            (relative.parts[0] in ('src', 'public') or
             (len(relative.parts) == 1 and target.suffix.lower() == '.html')))
