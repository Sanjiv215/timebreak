"""Build and independently compare two fresh Blender exports of all 8 assets."""
import hashlib, pathlib, subprocess, tempfile, shutil, json, sys
root=pathlib.Path(__file__).resolve().parent
run=lambda path:subprocess.run(['blender','-b','--python',str(path/'build-assets.py')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT,timeout=150)
with tempfile.TemporaryDirectory(prefix='timebreak-blender-repeat-') as td:
    out=[]
    for token in ('a','b'):
        p=pathlib.Path(td)/token;p.mkdir()
        shutil.copy2(root/'build-assets.py',p/'build-assets.py')
        run(p)
        counts=json.loads((p/'build-results.json').read_text())
        assert len(counts)==4 and all(0<low<high<2000 for high,low in counts.values())
        digests={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in p.glob('*.mesh.json')}
        binary={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in p.glob('*.glb')}
        assert len(digests)==len(binary)==8
        out.append((counts,digests,binary))
    assert out[0][:2]==out[1][:2], 'Geometry repeatability failure'
    print('PASS: 8/8 exact neutral mesh digests and triangle counts repeat')
    print('GLB byte exact:',sum(a==out[1][2][k] for k,a in out[0][2].items()),'/8')
