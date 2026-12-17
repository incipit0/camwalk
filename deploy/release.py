"""Run as the unprivileged release account on camwalk-live (Ubuntu 24.04)."""

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request


def systemctl(action, service):
    subprocess.run(["sudo", "-n", "/usr/bin/systemctl", action, service], check=True)


def check_origin(release):
    # Probe the local origin, bypassing Cloudflare caches and environment proxies.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def get(path):
        with opener.open("http://127.0.0.1:31471" + path, timeout=3) as response:
            return response.read()

    for attempt in range(15):
        try:
            web = release / "client/dist"
            if get("/") != (web / "index.html").read_bytes():
                raise ValueError("Wrong index page")
            # The manually installed bootstrap release predates revision.txt.
            if (web / "revision.txt").exists() and get("/revision.txt") != (release / "REVISION").read_bytes():
                raise ValueError("Wrong client revision")
            if not isinstance(json.loads(get("/api/session")), dict):
                raise ValueError("Invalid session API response")
            handshake = get("/socket.io/?EIO=4&transport=polling")
            if not handshake.startswith(b"0") or not json.loads(handshake[1:]).get("sid"):
                raise ValueError("Socket.IO handshake failed")
            return
        except (OSError, ValueError, AttributeError):
            if attempt == 14:
                raise
            time.sleep(1)


def link(path, target):
    # rename(2) keeps the public path available during a switch.
    pending = path.with_suffix(".next")
    pending.unlink(missing_ok=True)
    pending.symlink_to(target, target_is_directory=True)
    pending.replace(path)


def stage(root, archive, revision, digest):
    if not re.fullmatch("[a-f0-9]{40}", revision):
        raise ValueError("Invalid revision")
    with archive.open("rb") as stream:
        checksum = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
        if checksum.hexdigest() != digest:
            raise ValueError("Archive checksum mismatch")
        stream.seek(0)
        dest = Path(tempfile.mkdtemp(dir=root / "releases", prefix=revision + "."))
        try:
            with tarfile.open(fileobj=stream, mode="r:gz") as bundle:
                bundle.extractall(dest, filter="data")
            for name in ("server/src/index.ts", "shared/index.ts", "client/dist/index.html",
                         "node_modules/tsx/package.json", "node_modules/better-sqlite3/package.json"):
                if not (dest / name).is_file():
                    raise ValueError(f"Missing {name}")
            for name in ("REVISION", "client/dist/revision.txt"):
                if (dest / name).read_text().strip() != revision:
                    raise ValueError("Release revision mismatch")
            if not re.fullmatch("[a-f0-9]{64}", (dest / "RUNTIME_SHA").read_text().strip()):
                raise ValueError("Invalid runtime fingerprint")
            dest.chmod(0o755)
            return dest
        except BaseException:
            shutil.rmtree(dest)
            raise


def activate(root, candidate):
    current, previous, runtime = (root / name for name in ("current", "previous", "runtime"))
    old = current.resolve(strict=True)
    prior = previous.resolve(strict=True) if previous.exists() else None
    running = runtime.resolve(strict=True)
    fingerprint = running / "RUNTIME_SHA"
    restart = not fingerprint.is_file() or fingerprint.read_bytes() != (candidate / "RUNTIME_SHA").read_bytes()
    if restart:
        # Refuse to start potentially migrating code without a verified SQLite backup.
        systemctl("start", "camwalk-predeploy.service")
    try:
        link(previous, old)
        link(current, candidate)
        if restart:
            link(runtime, candidate)
            systemctl("restart", "camwalk.service")
        check_origin(candidate)
    except BaseException:
        link(current, old)
        if prior:
            link(previous, prior)
        else:
            previous.unlink(missing_ok=True)
        if restart:
            link(runtime, running)
            systemctl("restart", "camwalk.service")
        check_origin(old)
        print("Previous release restored and checked. Database left intact.", file=sys.stderr)
        raise
    print("Released", candidate.name, "with restart" if restart else "without restarting multiplayer")


def prune(root):
    # A client-only release can leave Node running from a much older directory.
    keep = {(root / name).resolve(strict=True) for name in ("current", "runtime")}
    previous = root / "previous"
    if previous.is_symlink():
        keep.add(previous.resolve(strict=True))
    for release in (root / "releases").iterdir():
        if (release not in keep and not release.is_symlink() and release.is_dir()
                and re.fullmatch(r"[a-f0-9]{40}\.[a-z0-9_]+", release.name)):
            shutil.rmtree(release)


def main(revision, digest):
    import fcntl
    import signal

    signal.signal(signal.SIGHUP, signal.SIG_IGN)
    os.umask(0o022)
    root = Path("/opt/camwalk/managed")
    with (root / "deploy.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        # Reclaim unused staging directories from interrupted or failed releases.
        prune(root)
        archive = Path.home() / "camwalk.tgz"
        candidate = stage(root, archive, revision, digest)
        archive.unlink()
        activate(root, candidate)
        prune(root)


if __name__ == "__main__":
    main(*sys.argv[1:])
