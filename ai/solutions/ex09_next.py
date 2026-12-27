import random

from check import check, finish

text = """the cat sat on the mat . the dog sat on the rug . the cat saw the dog .
the dog saw a bird . a bird sat on the roof . the cat ran to the roof . the dog ran to the river ."""


def build(text):
    words = text.split()
    table = {}
    for a, b in zip(words, words[1:]):
        table.setdefault(a, []).append(b)
    return table


def write(table, start, length):
    words = [start]
    while len(words) < length and words[-1] in table:
        words.append(random.choice(table[words[-1]]))
    return " ".join(words)


small = build("a b a c a b")
check("after a", small.get("a"), ["b", "c", "b"])
check("after b", small.get("b"), ["a"])

table = build(text)
check("after sat", table.get("sat"), ["on", "on", "on"])
for i in range(3):
    print(">", write(table, "the", 12))
finish()
