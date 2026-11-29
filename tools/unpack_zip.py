#!/usr/bin/env python3
"""Unpack zips uploaded to the top of the repository (used by .github/workflows/unzip.yml).

Run from the repository's top folder. Each *.zip there is checked, extracted, copied over the
repository and removed. A zip holding a single top-level folder is unpacked from inside that
folder. Zips with absolute paths, "..", symbolic links or more than 300 MB are refused whole.
Existing files are overwritten by the zip's copies but never deleted. Files under
.github/workflows/ are skipped when they differ, unless HAVE_WORKFLOW_TOKEN=true, because
GitHub's built-in token may not change workflow files.
Outputs: a Markdown report appended to $GITHUB_STEP_SUMMARY (or printed), and the names of
unpacked zips in $GITHUB_OUTPUT as "unpacked=...".
"""
import glob, os, shutil, stat, sys, tempfile, zipfile, filecmp
zips = sorted(glob.glob("*.zip"))
summary = open(os.environ["GITHUB_STEP_SUMMARY"], "a") if os.environ.get("GITHUB_STEP_SUMMARY") else sys.stdout
if not zips:
    summary.write("No zip files at the top of the repository.\n"); sys.exit(0)
allow_workflows = os.environ.get("HAVE_WORKFLOW_TOKEN") == "true"
LIMIT = 300 * 1024 * 1024
done = []
for z in zips:
    with zipfile.ZipFile(z) as zf:
        infos = zf.infolist()
        bad = []
        for i in infos:
            n = i.filename
            mode = (i.external_attr >> 16) & 0o170000
            if n.startswith("/") or n.startswith("\\") or ".." in n.replace("\\", "/").split("/") or ":" in n.split("/")[0]:
                bad.append(n + " (unsafe path)")
            if mode == stat.S_IFLNK:
                bad.append(n + " (symbolic link)")
        total = sum(i.file_size for i in infos)
        if total > LIMIT: bad.append("total size %d bytes is over the limit" % total)
        if bad:
            summary.write("## %s was not unpacked\n\n" % z + "".join("- %s\n" % b for b in bad[:50]))
            print("Refused", z, bad[:5]); continue
        tmp = tempfile.mkdtemp()
        zf.extractall(tmp)
    # Use the single top-level folder, if there is one.
    names = [n for n in os.listdir(tmp) if n not in ("__MACOSX", ".DS_Store")]
    src = os.path.join(tmp, names[0]) if len(names) == 1 and os.path.isdir(os.path.join(tmp, names[0])) else tmp
    copied, skipped = 0, []
    for root, dirs, files in os.walk(src):
        dirs[:] = [d for d in dirs if d not in (".git", "__MACOSX")]
        for f in files:
            if f == ".DS_Store": continue
            s = os.path.join(root, f); rel = os.path.relpath(s, src); dest = os.path.join(".", rel)
            if rel.replace("\\", "/").startswith(".github/workflows/") and not allow_workflows:
                if not (os.path.exists(dest) and filecmp.cmp(s, dest, shallow=False)): skipped.append(rel)
                continue
            os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
            shutil.copy2(s, dest); copied += 1
    os.remove(z)
    done.append(z)
    summary.write("## Unpacked %s\n\n%d files copied.\n" % (z, copied))
    if skipped:
        summary.write("\nThese workflow files differ from the repository's and were not changed, because this workflow may not edit workflow files. Update them by hand, or add an UNZIP_TOKEN secret (see the top of .github/workflows/unzip.yml):\n\n" + "".join("- %s\n" % k for k in skipped))
if os.environ.get("GITHUB_OUTPUT"):
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write("unpacked=%s\n" % " ".join(done))
