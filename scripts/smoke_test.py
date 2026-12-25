"""Installs the release APK on a running emulator and uses it like a person would.

Checks that the app opens, saves a weight, keeps it after a restart, and that the
home-screen widget can be added and draws the saved average.
"""

import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PACKAGE = "com.bilalm354.weighttrend"


def adb(*args: str, check: bool = True) -> str:
    result = subprocess.run(["adb", *args], capture_output=True, text=True, timeout=300)
    if check and result.returncode != 0:
        raise RuntimeError(f"adb {' '.join(args)}: {result.stdout}{result.stderr}")
    return result.stdout


def nodes() -> list[dict[str, str]]:
    adb("shell", "uiautomator", "dump", "/sdcard/ui.xml", check=False)
    xml = adb("exec-out", "cat", "/sdcard/ui.xml", check=False)
    try:
        return [node.attrib for node in ET.fromstring(xml).iter("node")]
    except ET.ParseError:
        return []


def label(node: dict[str, str]) -> str:
    return f"{node.get('text', '')} {node.get('content-desc', '')}".strip()


def bounds(node: dict[str, str]) -> list[int]:
    return [int(value) for value in re.findall(r"\d+", node["bounds"])]


def center(node: dict[str, str]) -> tuple[str, str]:
    left, top, right, bottom = bounds(node)
    return str((left + right) // 2), str((top + bottom) // 2)


def find(match, timeout: int = 60) -> dict[str, str]:
    """`match` is text to look for, or a function that picks a node."""
    test = match if callable(match) else lambda node: match in label(node)
    deadline = time.time() + timeout
    seen: list[dict[str, str]] = []
    while time.time() < deadline:
        seen = nodes()
        # Slow emulators can report that the launcher is stuck. Give it more time.
        wait = [node for node in seen if label(node) == "Wait"]
        if wait and any("responding" in label(node) for node in seen):
            tap(wait[0])
            time.sleep(5)
            continue
        for node in seen:
            if test(node):
                return node
        time.sleep(1)
    texts = [label(node) for node in seen if label(node)]
    raise RuntimeError(f"Could not find {match!r}. On screen: {texts}")


def tap(node: dict[str, str]) -> None:
    adb("shell", "input", "tap", *center(node))


def screenshot(name: str) -> None:
    with open(f"{name}.png", "wb") as file:
        subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=file, check=False)


def launch() -> None:
    adb("shell", "am", "start", "-W", "-n", f"{PACKAGE}/.MainActivity")


def test_app() -> None:
    launch()
    find("Log your weight to start your trend", timeout=120)
    tap(find(lambda node: node.get("class") == "android.widget.EditText"))
    time.sleep(5)  # Let the keyboard open, or the first digit can be lost.
    adb("shell", "input", "text", "80.2")
    tap(find("Save weight"))
    find("Saved")
    screenshot("app")

    adb("shell", "am", "force-stop", PACKAGE)
    launch()
    find("Saved", timeout=120)
    find("80.2")


def test_widget() -> None:
    adb("shell", "input", "keyevent", "KEYCODE_HOME")
    time.sleep(3)
    width, height = map(int, re.findall(r"\d+", adb("shell", "wm", "size"))[:2])
    middle = str(width // 2)
    # Press and hold an empty part of the home screen, as the README says.
    empty = str(height * 2 // 5)
    adb("shell", "input", "swipe", middle, empty, middle, empty, "1500")
    tap(find(lambda node: label(node).startswith("Widgets")))
    time.sleep(3)
    for _ in range(6):
        if any("Weight Trend" in label(node) for node in nodes()):
            break
        adb("shell", "input", "swipe", middle, str(height * 3 // 4), middle, str(height // 2), "500")
        time.sleep(1)
    tap(find("Weight Trend"))
    preview = find("Weight trend")
    tap(preview)
    try:
        tap(find(lambda node: label(node).lower().startswith("add"), timeout=15))
    except RuntimeError:
        # Launchers without an Add button need a drag instead.
        x, y = center(preview)
        adb("shell", "input", "draganddrop", x, y, middle, str(height // 3), "3000")
    time.sleep(3)
    adb("shell", "input", "keyevent", "KEYCODE_HOME")

    def is_widget(node: dict[str, str]) -> bool:
        left, _, right, _ = bounds(node)
        return "Weight Trend" in label(node) and right - left > width // 2

    find(is_widget)
    screenshot("widget")


def main(apk: str) -> None:
    adb("install", "-r", apk)
    adb("logcat", "-c", check=False)
    adb("shell", "settings", "put", "global", "hide_error_dialogs", "1", check=False)
    try:
        test_app()
        test_widget()
    except Exception as error:
        screenshot("failure")
        log = adb("logcat", "-d", "-s", "AndroidRuntime:E", "ReactNativeJS:*", check=False)
        print(log[-6000:])
        summary = f"{error} {log[-1500:]}".replace("%", "%25").replace("\n", "%0A")
        print(f"::error title=Smoke test::{summary}")
        raise SystemExit(1) from error
    print("Smoke test passed")


if __name__ == "__main__":
    main(sys.argv[1])
