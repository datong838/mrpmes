import re
src = r"E:\MES\XDAPP.exe"
data = open(src, "rb").read()
strs = re.findall(rb"[\x20-\x7e]{5,}", data)
http_pat = re.compile(rb"https?://|://|xdMrp|\.do\?|\.do\b|7688|ftp|www\.|socket|WinInet|WinHTTP|URLDownload")
hits = set()
for s in strs:
    if http_pat.search(s):
        hits.add(s.decode("ascii", "ignore"))
out = sorted(hits)
with open(r"D:\MES\tools\_urls.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("total ascii strings:", len(strs))
print("url-like hits:", len(out))
