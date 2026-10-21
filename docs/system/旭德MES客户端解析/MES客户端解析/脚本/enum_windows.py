import ctypes
from ctypes import wintypes

user32 = ctypes.windll.user32
TARGET_PID = 3064

user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
user32.GetClassNameW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
user32.IsWindowVisible.argtypes = [wintypes.HWND]


def get_text(hwnd):
    n = user32.GetWindowTextLengthW(hwnd)
    if n <= 0:
        return ""
    b = ctypes.create_unicode_buffer(n + 1)
    user32.GetWindowTextW(hwnd, b, n + 1)
    return b.value


def get_class(hwnd):
    b = ctypes.create_unicode_buffer(256)
    user32.GetClassNameW(hwnd, b, 256)
    return b.value


top = []


@ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
def enum_top(hwnd, lp):
    pid = wintypes.DWORD()
    user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
    if pid.value == TARGET_PID:
        top.append(hwnd)
    return True


user32.EnumWindows(enum_top, 0)

lines = []
child_total = [0]


@ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
def enum_child(hwnd, lp):
    child_total[0] += 1
    if child_total[0] <= 500:
        lines.append("    [child] " + get_class(hwnd) + " | vis=" + str(user32.IsWindowVisible(hwnd)) + " | " + get_text(hwnd))
    return True


for h in top:
    lines.append("TOP hwnd=" + str(h) + " class=" + get_class(h) + " visible=" + str(user32.IsWindowVisible(h)) + " title=[" + get_text(h) + "]")
    n = [0]
    user32.EnumChildWindows(h, enum_child, 0)

with open(r"D:\MES\tools\_wins.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print("top windows:", len(top))
print("child controls:", child_total[0])
