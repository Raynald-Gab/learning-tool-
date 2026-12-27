"""7. Read tiny letters

The letters L, T and O are drawn on a grid of 5 by 5. Write softmax. The program trains a one-layer network and then tests it on letters with a wrong dot in them.
"""
import math
import random

from check import check, finish

LETTERS = {
    "L": "#.... #.... #.... #.... #####",
    "T": "##### ..#.. ..#.. ..#.. ..#..",
    "O": ".###. #...# #...# #...# .###.",
}
names = list(LETTERS)


def softmax(scores):
    # TODO: return chances that add up to 1
    return [0 for s in scores]


def dots(text):
    return [1 if c == "#" else 0 for c in text if c != " "]


def damage(picture):
    copy = picture[:]
    i = random.randrange(25)
    copy[i] = 1 - copy[i]
    return copy


random.seed(1)
weights = [[0.0] * 25 for _ in names]


def read(picture):
    return softmax([sum(w * p for w, p in zip(row, picture)) for row in weights])


for i in range(600):
    k = random.randrange(3)
    picture = damage(dots(LETTERS[names[k]]))
    chances = read(picture)
    for n in range(3):
        error = chances[n] - (1 if n == k else 0)
        for d in range(25):
            weights[n][d] -= 0.1 * error * picture[d]

check("softmax of equal scores", softmax([1, 1]), [0.5, 0.5])
check("softmax adds up to 1", round(sum(softmax([3, 1, 0])), 6), 1.0)
right = 0
for i in range(100):
    k = i % 3
    chances = read(damage(dots(LETTERS[names[k]])))
    right += chances.index(max(chances)) == k
print(right, "of 100 damaged letters read correctly")
check("at least 95 correct", right >= 95, True)
finish()
