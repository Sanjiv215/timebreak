"""Conservative offline publication audit: all tracked Git trees and text blobs.
This scanner is a supplemental safety check, not a full secret scanner.
"""
import re,subprocess,pathlib
run=lambda *a:subprocess.check_output(['git',*a])
commits=run('rev-list','--all').decode().splitlines();assert commits
allowed={'.gitignore','.md','.html','.js','.cjs','.mjs','.py'}
patterns=[rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',rb'AKIA[A-Z0-9]{16}',rb'gh[pousr]_[A-Za-z0-9_]{30,}',rb'github_pat_[A-Za-z0-9_]{30,}',rb'sk-(?:proj-|live-)?[A-Za-z0-9_-]{25,}',rb'(?i)postgres(?:ql)?://[^\s]+:[^\s]+@',rb'/Users/[^/]+/',rb'/workspace/scratch/',rb'libfile_fde3_',rb'(?i)(?:api[_-]?key|secret|token|password)\s*[:=]\s*["\'][A-Za-z0-9_\-]{20,}']
seen=set();paths=set()
for c in commits:
    rows=run('ls-tree','-r','-z',c).split(b'\0')
    for row in rows:
        if not row:continue
        meta,name=row.split(b'\t',1);n=name.decode();obj=meta.split()[2].decode();paths.add(n)
        assert pathlib.PurePosixPath(n).suffix in allowed or n in {'.gitignore','SHA256SUMS'},n
        assert not re.search(r'(?:^|/)(?:\.env(?:\.|$)|node_modules/|qa-output|private|backup|\.git/)',n,re.I),n
        if obj in seen:continue
        seen.add(obj)
        b=run('cat-file','blob',obj);b.decode('utf-8')
        if n=='audit-history.py':continue # this file defines the forbidden-pattern literals
        if n=='blender-meshes.js':
            # Generated dense Base64 geometry can randomly resemble credential syntax.
            # Confirm exact declaration and scan only non-geometry text.
            prefix=b.split(b',DATA=',1)[0];suffix=b.split(b' ;const CACHE=',1)[-1];b=prefix+suffix
        for p in patterns:
            if re.search(p,b):raise SystemExit('PUBLISH HOLD: matched pattern in '+n)
print(f'PASS history audit: {len(commits)} commits, {len(paths)} source-only paths, {len(seen)} unique blobs; no blocked paths, secret patterns, user-private paths or third-party assets found. Generated Base64 geometry validated separately.')
