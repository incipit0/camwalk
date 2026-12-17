#!/usr/bin/env bash
# One-time bootstrap for the existing /opt/camwalk systemd installation.
# Run as the human VM administrator, never in a GitHub Actions job.
set -euo pipefail
login=${1:-}
[[ $login =~ ^sa_[0-9]+$ ]] || { echo 'Expected sa_<service account numeric ID>'; exit 1; }
getent passwd "$login" >/dev/null || { echo "OS Login cannot resolve $login yet."; exit 1; }
cd /opt/camwalk
[[ -L current && -s current/REVISION && ! -e managed ]]
origin=$(readlink -e current)
[[ $origin =~ ^/opt/camwalk/releases/[0-9a-f]{40}$ ]]
[[ $(systemctl show camwalk.service --property=User --value) == camwalk-svc ]]
systemctl is-active --quiet camwalk.service
sudo test -s /var/lib/camwalk/camwalk.db
sudo test -x /usr/bin/sqlite3
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cat > "$tmp/override.conf" <<'UNIT'
[Service]
WorkingDirectory=/opt/camwalk/managed/runtime
Environment=CAMWALK_DIST=/opt/camwalk/current/client/dist
Environment=CAMWALK_PREVIOUS_DIST=/opt/camwalk/managed/previous/client/dist
TimeoutStopSec=60
UNIT
cat > "$tmp/camwalk-predeploy.service" <<'UNIT'
[Unit]
Description=Verified CamWalk backup before a backend release

[Service]
Type=oneshot
User=camwalk-svc
Group=camwalk-svc
StateDirectory=camwalk
StateDirectoryMode=0700
WorkingDirectory=/var/lib/camwalk
UMask=0077
ExecStartPre=/usr/bin/test -s camwalk.db
ExecStart=/usr/bin/sqlite3 camwalk.db ".timeout 10000" ".backup predeploy-next.db"
ExecStart=/usr/bin/bash -ec '/usr/bin/sqlite3 predeploy-next.db "PRAGMA quick_check" | /usr/bin/grep -qx ok'
ExecStart=/usr/bin/mv -f predeploy-next.db predeploy.db
ProtectSystem=strict
ProtectHome=yes
PrivateNetwork=yes
NoNewPrivileges=yes
UNIT
echo "$login ALL=(root) NOPASSWD: /usr/bin/systemctl start camwalk-predeploy.service, /usr/bin/systemctl restart camwalk.service" > "$tmp/sudoers"
sudo visudo -cf "$tmp/sudoers"
sudo install -m 0644 "$tmp/camwalk-predeploy.service" /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start camwalk-predeploy.service
sudo install -d -m 0755 managed managed/releases /etc/systemd/system/camwalk.service.d
sudo ln -s "$origin" managed/current
sudo ln -s "$origin" managed/runtime
sudo ln -s /opt/camwalk/managed/current current.next
sudo mv -Tf current.next current
sudo install -m 0644 "$tmp/override.conf" /etc/systemd/system/camwalk.service.d/20-deployment.conf
sudo systemctl daemon-reload
sudo install -m 0440 "$tmp/sudoers" /etc/sudoers.d/camwalk-release
sudo chown "$login" managed managed/releases
echo 'Ready. The running process has not been restarted.'
