# -*- coding: utf-8 -*-
"""可插拔 Embedding 层。

默认 HashEmbedding：零依赖、确定性、字面相似（字符 n-gram 哈希投影），
用于在没有本地 embedding 模型时立即跑通全链路。它不是语义向量——
需要真实语义检索时，把 config.EMBED_BACKEND 切到 ollama 或 openai。

所有后端统一输出 1-D float32 数组（长度 = config.EMBED_DIM），并做 L2 归一化。
"""
import hashlib
import math
import re
import struct
import time
import urllib.request

import config


def _l2(v):
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]


def _pack(v):
    """转成 sqlite-vec 需要的 float32 little-endian blob。"""
    return struct.pack("<%df" % len(v), *v)


class HashEmbedding:
    """字符 2-gram 哈希投影 + L2 归一化。确定性、无依赖、保留字面相似。"""

    def __init__(self, dim=None):
        self.dim = dim or config.EMBED_DIM
        self.name = "hash"

    def embed(self, texts):
        out = []
        for t in texts:
            v = [0.0] * self.dim
            s = re.sub(r"\s+", "", str(t).lower())
            grams = [s[i:i + 2] for i in range(len(s) - 1)] or [s]
            for g in grams:
                h = int.from_bytes(hashlib.blake2b(g.encode("utf-8"), digest_size=8).digest(), "little")
                v[h % self.dim] += 1.0
            out.append(_l2(v))
        return out


class OllamaEmbedding:
    """通过 ollama /api/embed 调本地模型（需本机安装 ollama 并已拉取模型）。"""

    def __init__(self, dim=None):
        self.dim = dim or config.EMBED_DIM
        self.name = "ollama:" + config.OLLAMA_MODEL

    def embed(self, texts):
        payload = ('{"model":"%s","input":%s}' % (
            config.OLLAMA_MODEL,
            __import__("json").dumps(list(texts), ensure_ascii=False),
        )).encode("utf-8")
        req = urllib.request.Request(config.OLLAMA_URL, data=payload,
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as r:
            data = __import__("json").loads(r.read().decode("utf-8"))
        vecs = data["embeddings"]
        return [_l2(list(map(float, v))[:self.dim]) for v in vecs]


class OpenAICompatEmbedding:
    """OpenAI /v1/embeddings 兼容端点（DeepSeek/硅基/本地 vLLM 等）。"""

    def __init__(self, dim=None):
        self.dim = dim or config.EMBED_DIM
        self.name = "openai:" + config.OPENAI_EMBED_MODEL

    def embed(self, texts):
        payload = __import__("json").dumps({
            "model": config.OPENAI_EMBED_MODEL,
            "input": list(texts),
        }).encode("utf-8")
        headers = {"Content-Type": "application/json"}
        if config.OPENAI_API_KEY:
            headers["Authorization"] = "Bearer " + config.OPENAI_API_KEY
        req = urllib.request.Request(config.OPENAI_EMBED_URL, data=payload, headers=headers)
        with urllib.request.urlopen(req, timeout=120) as r:
            data = __import__("json").loads(r.read().decode("utf-8"))
        vecs = [d["embedding"] for d in sorted(data["data"], key=lambda x: x.get("index", 0))]
        return [_l2(list(map(float, v))[:self.dim]) for v in vecs]


def get_embedder():
    backend = (config.EMBED_BACKEND or "hash").lower()
    if backend == "ollama":
        return OllamaEmbedding()
    if backend == "openai":
        return OpenAICompatEmbedding()
    return HashEmbedding()


def sha_of(text):
    return hashlib.sha256(text.encode("utf-8", "ignore")).hexdigest()
