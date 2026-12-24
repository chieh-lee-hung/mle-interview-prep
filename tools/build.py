"""Build dist/index.html: one offline HTML file from src/ and content/."""
import pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
read = lambda p: (ROOT / p).read_text()

# Script order matters: later files use names defined by earlier ones.
BEFORE = ['base.js', 'outline.js', 'terms.js', 'math.js', 'formula.js', 'scenes.js', 'figures.js']
AFTER = ['reference.js', 'examples.js', 'engine.js', 'tools.js', 'views.js']


def node(*args):
    r = subprocess.run(['node', *args], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)


def main():
    node('tools/check.js')
    chapters = sorted(p.name for p in (ROOT / 'content').glob('*.js'))
    files = [f'src/{f}' for f in BEFORE] + [f'content/{f}' for f in chapters] + [f'src/{f}' for f in AFTER]
    script = '\n'.join(read(f) for f in files)
    out = ROOT / 'dist'
    out.mkdir(exist_ok=True)
    js = out / 'script.js'
    js.write_text(f"(() => {{\nconst VERSION = '{read('VERSION').strip()}';\n{script}\n}})();\n")
    node('--check', str(js))
    page = read('src/page.html').replace('/*STYLE*/', read('src/style.css'), 1).replace('/*SCRIPT*/', js.read_text(), 1)
    js.unlink()
    (out / 'index.html').write_text(page)
    print(f'built dist/index.html ({len(page.encode()) // 1024} KB)')


if __name__ == '__main__':
    main()
