import sys
p = sys.argv[1]
with open(p, 'rb') as f:
    d = f.read()
if not d.startswith(b'\xef\xbb\xbf'):
    with open(p, 'wb') as f:
        f.write(b'\xef\xbb\xbf' + d)
    print("BOM added:", p)
else:
    print("BOM already present:", p)
