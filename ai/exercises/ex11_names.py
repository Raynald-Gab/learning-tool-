"""11. A name inventor

Finish questions, which cuts one name into pairs of "last 3 letters" and "next letter". Everything else is ready. Training takes about ten seconds.
"""
import math
import random

from check import check, finish

NAMES = """maria ana liza rosa elena carmen teresa luz gloria corazon ligaya mayumi tala diwata amihan
jose juan pedro miguel andres emilio ramon carlos antonio rafael gabriel daniel marco paolo
angelo jericho joshua john mark james christian nathan ethan liam noah lucas
angelica bianca camille danica erika francine hannah isabel jasmine katrina lorraine
nicole patricia samantha trisha vanessa althea andrea princess""".split()
LETTERS = ".abcdefghijklmnopqrstuvwxyz"
HIDDEN = 24


def questions(name):
    pairs = []
    # TODO: add (the 3 letters seen so far, the next letter) for every letter, and for the final dot
    return pairs


check("questions for ana", questions("ana"), [("...", "a"), ("..a", "n"), (".an", "a"), ("ana", ".")])
if not questions("ana"):
    finish()
    raise SystemExit

random.seed(3)
small = lambda: random.uniform(-0.1, 0.1)
# into[place][letter] holds the weights from that letter in that place to every hidden neuron
into = [[[small() for _ in range(HIDDEN)] for _ in LETTERS] for _ in range(3)]
out = [[small() for _ in range(HIDDEN)] for _ in LETTERS]
bias = [0.0] * 27


def forward(seen):
    rows = [into[p][LETTERS.index(c)] for p, c in enumerate(seen)]
    hidden = [math.tanh(a + b + c) for a, b, c in zip(*rows)]
    scores = [sum(w * h for w, h in zip(out[n], hidden)) + bias[n] for n in range(27)]
    top = max(scores)
    powers = [math.exp(s - top) for s in scores]
    total = sum(powers)
    return rows, hidden, [p / total for p in powers]


def learn(seen, letter, rate):
    rows, hidden, chances = forward(seen)
    k = LETTERS.index(letter)
    blame = [0.0] * HIDDEN
    for n in range(27):
        error = chances[n] - (n == k)
        weights = out[n]
        for j in range(HIDDEN):
            blame[j] += error * weights[j]
            weights[j] -= rate * error * hidden[j]
        bias[n] -= rate * error
    for j in range(HIDDEN):
        step = rate * blame[j] * (1 - hidden[j] ** 2)
        for row in rows:
            row[j] -= step
    return -math.log(chances[k])


def invent():
    seen, name = "...", ""
    while len(name) < 12:
        letter = random.choices(LETTERS, forward(seen)[2])[0]
        if letter == ".":
            break
        name += letter
        seen = seen[1:] + letter
    return name


examples = [pair for name in NAMES for pair in questions(name)]
print(len(examples), "questions from", len(NAMES), "names")
first = last = 0
for turn in range(40):
    random.shuffle(examples)
    last = sum(learn(seen, letter, 0.1) for seen, letter in examples) / len(examples)
    first = first or last
    if turn % 8 == 0 or turn == 39:
        print(f"round {turn + 1}: loss {last:.2f}")

print("New names:", ", ".join(invent() for _ in range(10)))
check("the loss went down a lot", last < first * 0.7, True)
finish()
