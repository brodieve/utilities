# synology

Scripts for the Synology NAS.

## NAS customizations

### Boot tasks

DSM Task Scheduler (Control Panel → Task Scheduler) runs these at boot-up. DSM
updates can wipe hand-written systemd units, so boot-time setup lives here
instead.

| Task | Runs as | What it does | Waits for |
|---|---|---|---|
| `load tun.ko kmod for gluetun` | root | `insmod /lib/modules/tun.ko`, the kernel module gluetun's VPN needs | — |
| `linuxbrew-mount` | root | Bind-mounts the homes share onto `/home` (if it isn't mounted already) and sets owner and permissions on `/home` and `/home/linuxbrew` | — |
| `reboot-nitter-fix` | root | `sleep 20; bash /home/brodie/fix.sh`, which runs `compose up -d` on the `apps` stack ([fix.sh](#fixsh)) | both tasks above |
| `remote-boot` | brodie | `~/.local/bin/remote-boot.sh`, which starts the Remote daemon and the Rex server ([remote-boot.sh](#remote-bootsh)) | both tasks above |

`linuxbrew-mount` has to run first: Homebrew lives under `/home/linuxbrew`, and
`fix.sh` is called through `/home/brodie`.

To list the tasks from a shell:

```sh
sudo sqlite3 /usr/syno/etc/esynoscheduler/esynoscheduler.db \
  'select task_name, owner, depend_on_task, operation from task'
```

### Symlinks into this repo

The tasks and shell shortcuts run these scripts through symlinks, so edits in
the repo take effect without copying anything. Moving or renaming this folder
breaks them.

| Link | Target |
|---|---|
| `~/fix.sh` | `synology/fix.sh` |
| `~/plex.sh` | `synology/plex-synology-update.sh` |
| `~/.local/bin/remote-boot.sh` | `synology/remote-boot.sh` |

## plex-synology-update.sh

Downloads the latest Plex Media Server package for **Synology DSM 7.2.2+** and
installs it with `synopkg`.

Plex publishes its release manifest at `https://plex.tv/api/downloads/5.json`.
DSM 7.2.2 and newer have their own entry there (`Synology (DSM 7.2.2+)`, distro
id `synology-dsm72`), separate from the older DSM 7 packages. The script reads
that entry, picks the build matching the NAS architecture, verifies the
published SHA-1, then stops, installs and restarts the package.

### Usage

Copy it to the NAS and run it as root:

```sh
scp synology/plex-synology-update.sh admin@nas:/volume1/homes/admin/
ssh admin@nas
sudo -i
/volume1/homes/admin/plex-synology-update.sh
```

```
  -a, --arch ARCH     x86_64, aarch64 or armv7neon (auto-detected from uname -m)
  -t, --token TOKEN   Plex token; defaults to $PLEX_TOKEN
  -c, --channel CH    public (default) or plexpass for early releases
  -d, --dest DIR      download directory (default: first writable of
                      /volume1/@tmp, /var/services/tmp, /tmp)
  -n, --dry-run       download and verify only, do not install
  -f, --force         install even if the installed version already matches
  -k, --keep          keep the downloaded .spk
      --distro ID     override the manifest distro id
  -h, --help          show help
```

It exits 0 without downloading when the installed version already matches, so
it is safe to run from a scheduled task in DSM's Task Scheduler.

### Notes

- Needs root, since `synopkg` does.
- Only depends on `sh`, `curl` or `wget`, `sed`/`grep`/`awk` and `sha1sum` —
  DSM ships neither `jq` nor `python`, so the manifest is parsed with `grep`.
- `synopkg version` reports the version from the package's own `INFO` file,
  whose build suffix differs from the manifest's (`1.43.3.10896-720010896` vs
  `1.43.3.10896-cb3ebc72d`), so only the numeric part is compared.
- `--channel plexpass` needs a Plex Pass account and its token
  ([how to find it](https://support.plex.tv/articles/204059436)).

## fix.sh

Brings the `apps` Docker Compose stack in `/volume1/docker/apps` back up with
`docker compose up -d`, then prints whether that worked.

### Usage

Run it from a DSM boot task (Control Panel → Task Scheduler → Triggered Task →
Boot-up) as root, with a short delay so Docker is ready:

```sh
sleep 20; bash /home/brodie/fix.sh
```

`~/fix.sh` is a symlink to this file, so the task picks up edits made in the
repo.

### Notes

- Needs `docker`, which is root-only on DSM. The script calls `sudo`, so it
  also works when run by an admin user with passwordless sudo.
- The stack path is hard-coded.

## i915probe.py

Checks whether `btop` can read Intel GPU stats on this machine. It makes the
same `perf_event_open` calls as btop 1.4.8's `intel_gpu_top` setup
(`pmu_init()`: the GT count probe and the interrupts counter) against the
kernel's `i915` PMU, and prints the result of each.

### Usage

```sh
python3 synology/i915probe.py
sudo python3 synology/i915probe.py   # compare with root
```

It prints the uid, the `i915` PMU type and `perf_event_paranoid`, then one line
per counter with `OK` or the error. btop's GPU panel needs `interrupts gt0` to
open and the `gt1` probe to fail with `No such file or directory` (ENOENT).

### Notes

- x86_64 only: the `perf_event_open` syscall number (298) is hard-coded.
- Needs `/sys/bus/event_source/devices/i915`, so the i915 driver must be loaded.
- DSM has no system `python3`; use Homebrew's.

## remote-boot.sh

Starts the Remote daemon and a [Rex](https://superlogical.com/rex) personal
server in the background, then exits. Neither can install itself as a service
on DSM, since both need `systemctl --user`, so the `remote-boot` boot task
starts them instead.

### Usage

Run it as `brodie` from a DSM boot task:

```sh
/var/services/homes/brodie/.local/bin/remote-boot.sh
```

It is safe to run again by hand, or on a schedule as a restart-if-down check:

- `rex server start` does nothing if a Rex server is already running.
- Remote is not started a second time if a `remote run` process already
  belongs to the user.

### Notes

- Boot tasks start with an empty environment, so it sets `HOME`, `PATH` and
  `XDG_CONFIG_HOME` itself.
- It waits up to 5 minutes for Homebrew (`/home/linuxbrew`) to be mounted
  before starting anything.
- Remote runs under `setsid nohup`, so it outlives the task.
- Logs go to `~/.local/state/remote-boot.log`.
