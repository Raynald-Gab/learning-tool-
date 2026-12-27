"""10. Attention by hand

Finish attention. Compare the query with every key, turn the matches into shares with softmax, and return the shares together with the mix of the values.
"""
import math

from check import check, finish


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def softmax(scores):
    powers = [math.exp(s) for s in scores]
    return [p / sum(powers) for p in powers]


def attention(query, keys, values):
    # TODO: 1. one match per key, with dot  2. shares with softmax  3. mix the values by their shares
    shares = [0 for k in keys]
    mix = [0 for v in values[0]]
    return shares, mix


words = ["cat", "drank", "milk"]
keys = [[4, 0], [0, 0], [0, 4]]      # first number: is it an animal?  second: is it food?
values = [[1, 0], [0, 0], [0, 1]]
shares, mix = attention([1, 0], keys, values)   # "it" looks for an animal
for word, share in zip(words, shares):
    print(f"{word:6} {share:.0%}")

check("shares add up to 1", round(sum(shares), 6), 1.0)
check("share of cat", round(shares[0], 3), 0.965)
check("mix", [round(m, 3) for m in mix], [0.965, 0.018])
check("equal keys share equally", attention([1], [[2], [2]], [[0], [10]])[1], [5.0])
finish()
