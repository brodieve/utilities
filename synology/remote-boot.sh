#!/bin/sh
# Start the Remote daemon and the Rex server detached, unless they are already
# running, then exit.
# Run by DSM Task Scheduler as brodie: at boot-up, and optionally every few
# minutes as a restart-if-down check.
export HOME=/var/services/homes/brodie
export XDG_CONFIG_HOME="$HOME/.config"
export PATH="$HOME/.local/bin:/home/linuxbrew/.linuxbrew/bin:/home/linuxbrew/.linuxbrew/sbin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/local/bin"
export HERDR_SOCKET_PATH="$HOME/.config/herdr/herdr.sock"
LOG="$HOME/.local/state/remote-boot.log"
cd "$HOME"

# Wait (up to 5 min) for the volume and Homebrew to be available.
i=0
while [ ! -x /home/linuxbrew/.linuxbrew/bin/herdr ] && [ "$i" -lt 60 ]; do
  sleep 5; i=$((i + 1))
done

# Rex personal server (binary installed with install.sh --user). "rex server
# start" exits 0 without doing anything if a server is already running.
if [ -x "$HOME/.local/bin/rex" ]; then
  echo "$(date) rex: $("$HOME/.local/bin/rex" server start 2>&1)" >>"$LOG"
fi

# Don't start a second copy.
if ps -eo user,args | awk -v u="$(id -un)" '$1==u && $2 ~ /remote(-linux-amd64)?$/ && $3=="run"{f=1} END{exit !f}'; then
  echo "$(date) remote already running; not starting" >>"$LOG"
  exit 0
fi

echo "$(date) starting remote" >>"$LOG"
setsid nohup "$HOME/.local/bin/remote" run </dev/null >>"$LOG" 2>&1 &
