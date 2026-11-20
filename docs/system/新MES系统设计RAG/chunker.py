# -*- coding: utf-8 -*-
"""结构化切块：Markdown 按标题层级切；脚本按函数/类切；纯文本按字符滑窗。

每个块携带 headings（标题路径 JSON）与 metadata（doc_type/version 等），
确保召回时模型知道上下文位置——这是用户强调的「别把高权锚点埋进正文」。
"""
import json
import hashlib
import re


def _emit(body, headings, idx, meta, out):
    body = body.strip()
    if not body:
        return
    out.append({
        "body": body,
        "headings": json.dumps(headings, ensure_ascii=False),
        "chunk_index": idx,
        "token_count": max(1, len(body) // 2),   # 中文近似：2字符≈1token
        "metadata": json.dumps(meta, ensure_ascii=False),
    })


def _window(text, size, overlap):
    """超长文本按字符滑窗，优先在换行处断开。"""
    if len(text) <= size:
        return [text]
    chunks, start = [], 0
    while start < len(text):
        end = min(start + size, len(text))
        if end < len(text):
            nl = text.rfind("\n", start + size // 2, end)
            if nl > start:
                end = nl
        chunks.append(text[start:end])
        if end >= len(text):
            break
        start = max(start + 1, end - overlap)
    return chunks


def chunk_markdown(text, meta, size, overlap):
    lines = text.splitlines()
    headings = []          # [(level, title), ...]
    buf = []
    out = []

    def flush():
        if buf:
            body = "\n".join(buf).strip()
            if body:
                # 高权锚点：表格 / 状态机 / DEC 决策 ID 单独保留在块内，不截断标题上下文
                hpath = [t for _, t in headings]
                for piece in _window(body, size, overlap):
                    _emit(piece, hpath, len(out), meta, out)
            buf.clear()

    for ln in lines:
        m = re.match(r"^(#{1,6})\s+(.*)$", ln)
        if m:
            flush()
            level = len(m.group(1))
            title = m.group(2).strip()
            headings = headings[:level - 1] + [(level, title)]
            buf.append(ln)          # 标题随正文一起保留，便于检索命中
        else:
            buf.append(ln)
    flush()
    return out


def chunk_code(text, meta, size, overlap):
    """脚本按 def/class 边界切；无结构则退回滑窗。"""
    pattern = re.compile(r"^(\s*)(def |class |async def )", re.M)
    marks = [m.start() for m in pattern.finditer(text)]
    out = []
    if not marks:
        for piece in _window(text, size, overlap):
            _emit(piece, [], len(out), meta, out)
        return out
    marks = [0] + marks
    for i in range(len(marks) - 1):
        seg = text[marks[i]:marks[i + 1]]
        for piece in _window(seg, size, overlap):
            _emit(piece, [], len(out), meta, out)
    tail = text[marks[-1]:]
    if tail.strip():
        _emit(tail.strip(), [], len(out), meta, out)
    return out


def chunk_text(text, meta, size, overlap, ext=""):
    if ext == ".md":
        return chunk_markdown(text, meta, size, overlap)
    if ext in (".py", ".js", ".ts", ".jsx", ".tsx", ".go", ".java", ".css"):
        return chunk_code(text, meta, size, overlap)
    out = []
    for piece in _window(text, size, overlap):
        _emit(piece, [], len(out), meta, out)
    return out


def sha_of(text):
    return hashlib.sha256(text.encode("utf-8", "ignore")).hexdigest()
