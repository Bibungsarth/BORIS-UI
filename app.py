import glob, threading, time
import json, os, shutil, socket, subprocess, threading, time
from flask import Flask, jsonify, request, send_from_directory
from werkzeug.utils import secure_filename

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data")
WALL = os.path.join(BASE, "static", "wallpapers")
os.makedirs(DATA, exist_ok=True)
os.makedirs(WALL, exist_ok=True)

app = Flask(__name__, static_folder="static")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024

DEFAULT_SETTINGS = {
    "theme": "dark", "accent": "#4f8cff", "wallpaper": "g1", "brightness": 100,
    "saver_minutes": 2, "saver_type": "clock", "lock": True, "clock24": True,
}
DEFAULT_DEVICES = [
    {"id": "light1", "name": "Living Light", "type": "light", "on": False},
    {"id": "fan1", "name": "Fan", "type": "fan", "on": False},
    {"id": "plug1", "name": "Desk Plug", "type": "plug", "on": True},
    {"id": "temp1", "name": "Room Temp", "type": "sensor", "value": "24.5°C"},
]


def load(name, default):
    try:
        with open(os.path.join(DATA, name)) as f:
            return json.load(f)
    except Exception:
        return default


def save(name, obj):
    p = os.path.join(DATA, name)
    with open(p + ".tmp", "w") as f:
        json.dump(obj, f)
    os.replace(p + ".tmp", p)


def get_ip():
    try:
        return subprocess.check_output(["hostname", "-I"], text=True).split()[0]
    except Exception:
        return "no network"


def cpu_temp():
    with open("/sys/class/thermal/thermal_zone0/temp") as f:
        return round(int(f.read()) / 1000, 1)


def mem_used_pct():
    m = {}
    for line in open("/proc/meminfo"):
        k, v = line.split(":")
        m[k] = int(v.split()[0])
    return round(100 * (1 - m["MemAvailable"] / m["MemTotal"]))


def uptime():
    s = int(float(open("/proc/uptime").read().split()[0]))
    return f"{s // 3600}h {s % 3600 // 60}m"


@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/api/stats")
def stats():
    total, used, _ = shutil.disk_usage("/")
    return jsonify(temp=cpu_temp(), ram=mem_used_pct(), disk=round(100 * used / total),
                   ip=get_ip(), host=socket.gethostname(), uptime=uptime())


@app.route("/api/settings", methods=["GET", "POST"])
def settings():
    s = {**DEFAULT_SETTINGS, **load("settings.json", {})}
    if request.method == "POST":
        for k, v in (request.get_json() or {}).items():
            if k in DEFAULT_SETTINGS:
                s[k] = v
        save("settings.json", s)
    return jsonify(s)


@app.route("/api/notes", methods=["GET", "POST"])
def notes():
    if request.method == "POST":
        save("notes.json", request.get_json() or [])
    return jsonify(load("notes.json", []))


@app.route("/api/devices")
def devices():
    return jsonify(load("devices.json", DEFAULT_DEVICES))


@app.route("/api/devices/<dev_id>/toggle", methods=["POST"])
def toggle(dev_id):
    devs = load("devices.json", DEFAULT_DEVICES)
    for d in devs:
        if d["id"] == dev_id and "on" in d:
            d["on"] = not d["on"]
    save("devices.json", devs)
    return jsonify(devs)


@app.route("/api/wallpapers")
def wallpapers():
    return jsonify(sorted(f for f in os.listdir(WALL) if not f.startswith(".")))


@app.route("/api/wallpaper/<name>", methods=["DELETE"])
def del_wall(name):
    p = os.path.join(WALL, secure_filename(name))
    if os.path.isfile(p):
        os.remove(p)
    return jsonify(ok=True)


@app.route("/upload")
def upload_page():
    return ('<!doctype html><meta name=viewport content="width=device-width">'
            '<body style="font-family:sans-serif;padding:20px"><h2>Upload wallpaper</h2>'
            '<p>Best size: 480x320 (png, jpg, webp)</p>'
            '<form method=post action=/api/wallpaper enctype=multipart/form-data>'
            '<input type=file name=file accept="image/*"><button>Upload</button></form>')


@app.route("/api/wallpaper", methods=["POST"])
def upload_wall():
    f = request.files.get("file")
    if not f or not f.filename.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        return "Only png, jpg or webp files.", 400
    f.save(os.path.join(WALL, secure_filename(f.filename)))
    return 'Uploaded. <a href="/upload">Upload another</a>'


@app.route("/api/power/<action>", methods=["POST"])
def power(action):
    if action == "reboot":
        subprocess.Popen(["sudo", "/usr/bin/systemctl", "reboot"])
    elif action == "shutdown":
        subprocess.Popen(["sudo", "/usr/bin/systemctl", "poweroff"])
    return jsonify(ok=True)



def tdc():
    info = {}
    try:
        out = subprocess.check_output(["timedatectl", "show"], text=True, timeout=5)
        for line in out.splitlines():
            k, _, v = line.partition("=")
            info[k] = v
    except Exception:
        pass
    return info


ZONES = {"Asia/Kolkata", "UTC", "Asia/Dubai", "Europe/London"}


@app.route("/api/time")
def time_info():
    i = tdc()
    return jsonify(now=time.time(), tz=i.get("Timezone", "?"),
                   ntp=i.get("NTPSynchronized") == "yes", rtc=os.path.exists("/dev/rtc0"))


@app.route("/api/timezone", methods=["POST"])
def set_tz():
    tz = (request.get_json() or {}).get("tz")
    if tz not in ZONES:
        return "bad zone", 400
    subprocess.run(["sudo", "-n", "/usr/bin/timedatectl", "set-timezone", tz], timeout=10)
    return jsonify(ok=True)


@app.route("/api/time/sync", methods=["POST"])
def time_sync():
    for cmd in (["/usr/bin/timedatectl", "set-ntp", "true"],
                ["/usr/bin/systemctl", "restart", "systemd-timesyncd"]):
        try:
            subprocess.run(["sudo", "-n"] + cmd, timeout=15)
        except Exception:
            pass
    return jsonify(ok=True)


def rtc_saver():
    while True:
        time.sleep(1800)
        try:
            if os.path.exists("/dev/rtc0") and tdc().get("NTPSynchronized") == "yes":
                subprocess.run(["sudo", "-n", "/usr/sbin/hwclock", "--systohc"], timeout=10)
        except Exception:
            pass



FAN_DEFAULT = {"mode": "auto", "speed": 50}
_fan_over = False


def fan_cmd(*args):
    try:
        subprocess.run(["sudo", "-n", "/usr/local/bin/fanctl", *args], timeout=5)
    except Exception:
        pass


def fan_apply(f):
    if f.get("mode") == "manual":
        fan_cmd("set", str(max(0, min(100, int(f.get("speed", 50))))))
    else:
        fan_cmd("auto")


def fan_hwmon():
    for d in glob.glob("/sys/class/hwmon/hwmon*"):
        try:
            if open(d + "/name").read().strip() == "pwmfan":
                return d
        except Exception:
            pass
    return None


def fan_state():
    d = fan_hwmon()
    if not d:
        return {"available": False}

    def rd(n):
        try:
            return int(open(f"{d}/{n}").read())
        except Exception:
            return None
    pwm, rpm = rd("pwm1"), rd("fan1_input")
    return {"available": True, "pwm": round((pwm or 0) * 100 / 255), "rpm": rpm}


@app.route("/api/fan", methods=["GET", "POST"])
def fan_api():
    f = {**FAN_DEFAULT, **load("fan.json", {})}
    if request.method == "POST":
        j = request.get_json() or {}
        if j.get("mode") in ("auto", "manual"):
            f["mode"] = j["mode"]
        if "speed" in j:
            f["speed"] = max(0, min(100, int(j["speed"])))
        save("fan.json", f)
        fan_apply(f)
    return jsonify({**f, **fan_state(), "temp": cpu_temp()})


def fan_guard():
    global _fan_over
    while True:
        time.sleep(3)
        try:
            f = {**FAN_DEFAULT, **load("fan.json", {})}
            if f["mode"] == "manual" and not _fan_over:
                fan_apply(f)
            if f["mode"] != "manual":
                _fan_over = False
                continue
            t = cpu_temp()
            if t >= 75 and not _fan_over:
                fan_cmd("auto"); _fan_over = True
            elif t < 65 and _fan_over:
                fan_apply(f); _fan_over = False
        except Exception:
            pass


def fan_boot():
    fan_apply({**FAN_DEFAULT, **load("fan.json", {})})
    threading.Thread(target=fan_guard, daemon=True).start()


if __name__ == "__main__":
    threading.Thread(target=rtc_saver, daemon=True).start()
    fan_boot()
    app.run(host="0.0.0.0", port=8000, threaded=True)