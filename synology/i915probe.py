# Mimics btop 1.4.8 intel_gpu_top pmu_init(): get_num_gts() + interrupts open. x86_64 only.
import ctypes, os, struct
libc = ctypes.CDLL(None, use_errno=True)
NR_perf_event_open = 298
typ = int(open("/sys/bus/event_source/devices/i915/type").read())
ncpu = os.cpu_count()
def other(gt, x): return (0x100000 + x) | (gt << 60)
def try_open(config, clockid, label):
    flags = (1 << 25) if clockid else 0           # use_clockid bit
    attr = struct.pack("<IIQQQQQIIQQQQIiQ", typ, 104, config, 0, 0, 1, flags, 0, 0, 0, 0, 0, 0, 0, 1 if clockid else 0, 0)
    buf = ctypes.create_string_buffer(attr, 104)
    cpu = 0
    while True:
        fd = libc.syscall(NR_perf_event_open, buf, -1, cpu, -1, 0); e = ctypes.get_errno(); cpu += 1
        if not (fd < 0 and e == 22 and cpu < ncpu): break
    print(f"{label:34} 0x{config:016x} -> {'OK' if fd >= 0 else os.strerror(e)}")
    if fd >= 0: os.close(fd)
print(f"uid={os.getuid()} i915 type={typ} perf_event_paranoid={open('/proc/sys/kernel/perf_event_paranoid').read().strip()}")
try_open(other(0, 2), 1, "interrupts gt0 (as btop)")
try_open(other(0, 2), 0, "interrupts gt0 (no clockid)")
try_open(other(1, 2), 1, "interrupts gt1 probe (as btop)")
try_open(other(0, 0), 1, "actual-frequency gt0")
try_open(0x0, 1, "rcs0-busy")
print("btop needs gt0 OK, and the gt1 probe to fail with 'No such file or directory' (ENOENT).")
