"""Normalisasi & ekstraksi n-gram. HARUS identik dengan src/lib/classifier.js."""
import re

LEET = str.maketrans({"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s"})
N_MIN, N_MAX = 3, 5


def normalize(text: str) -> str:
    t = text.lower().translate(LEET)
    t = re.sub(r"[^a-z0-9]+", " ", t).strip()
    tokens, out, run = t.split(), [], []
    for tok in tokens:
        if len(tok) == 1 and tok.isalpha():
            run.append(tok)
            continue
        if run:
            out.extend(["".join(run)] if len(run) >= 3 else run)
            run = []
        out.append(tok)
    if run:
        out.extend(["".join(run)] if len(run) >= 3 else run)
    return " ".join(out)


def word_ngrams(word: str):
    w = f" {word} "
    grams = []
    for n in range(N_MIN, N_MAX + 1):
        if len(w) < n:
            continue
        for i in range(len(w) - n + 1):
            grams.append(w[i:i + n])
    return grams


def analyzer(text: str):
    grams = []
    for word in normalize(text).split():
        grams.extend(word_ngrams(word))
    return grams
