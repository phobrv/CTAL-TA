"""Offline EN → VI translation cache. Usage: translate.py /path/to/ct2-nllb"""

import html, json, re, sys
from pathlib import Path


def source(key):
    return next(Path(".").glob("ISTQB*" + key + "*.md")).read_text()


def segments(text):
    for line in text.split("\n"):
        if not line or line.startswith(("<", "!", "---")):
            continue
        for part in re.split(r"\||<br>| • ", line):
            part = re.sub(
                r"^(?:#+ |\- |[a-eA-E]\) |\d+\. |TA-[\d.]+ \(K\d\) )", "", part.strip()
            )
            for s in re.split(r"(?<=[.?!]) (?=[A-Z0-9“])", part):
                if re.search("[a-zA-Z]{3}", s) and "http" not in s and len(s) < 1300:
                    yield s


if __name__ == "__main__":
    import ctranslate2 as ct, sentencepiece as sp

    folder = Path(sys.argv[1])
    cache = folder / "translations.jsonl"
    done = (
        dict(map(json.loads, cache.read_text().splitlines())) if cache.exists() else {}
    )
    model = ct.Translator(str(folder), intra_threads=5, compute_type="int8")
    tok = sp.SentencePieceProcessor(model_file=str(folder / "sentencepiece.bpe.model"))
    texts = [
        source("Questions").split("## Question #1 (")[1],
        source("Answers").split('<a id="page-10">')[1],
        source("Syllabus"),
    ]
    with cache.open("a") as out:
        for text in texts:
            todo = sorted(set(segments(text)) - done.keys(), key=len)
            for j in range(0, len(todo), 32):
                batch = todo[j : j + 32]
                inputs = [
                    ["eng_Latn"]
                    + tok.encode(html.unescape(s.replace("**", "")), out_type=str)
                    + ["</s>"]
                    for s in batch
                ]
                results = model.translate_batch(
                    inputs,
                    target_prefix=[["vie_Latn"]] * len(inputs),
                    beam_size=1,
                    max_decoding_length=2 * max(map(len, inputs)) + 12,
                    repetition_penalty=1.06,
                )
                for s, r in zip(batch, results):
                    v = "".join(r.hypotheses[0][1:]).replace("▁", " ").strip()
                    done[s] = v
                    print(json.dumps([s, v], ensure_ascii=False), file=out)
                out.flush()
            print("Translated", len(todo))
