"""6. A network from nothing

This network has 2 inputs, 4 hidden neurons and 1 output. The backward part is written for you. Finish forward, which works out the hidden neurons and the answer. Then it learns the crossed pattern, which one neuron cannot do.
"""
import math
import random

from check import check, finish

random.seed(4)
H = 4
hw = [[random.uniform(-1, 1), random.uniform(-1, 1)] for _ in range(H)]  # weights into the hidden neurons
hb = [0.0] * H
ow = [random.uniform(-1, 1) for _ in range(H)]                           # weights into the output
ob = 0.0


def sigmoid(x):
    return 1 / (1 + math.exp(-x))


def forward(x):
    hidden = [0.0] * H
    total = 0.0
    # TODO: fill hidden[j] for every j, using math.tanh
    # TODO: add hidden[j] * ow[j] for every j to total, then add ob
    return hidden, sigmoid(total)


def learn(x, want, rate):
    global ob
    hidden, answer = forward(x)
    error = answer - want
    for j in range(H):
        blame = error * ow[j] * (1 - hidden[j] ** 2)
        ow[j] -= rate * error * hidden[j]
        hw[j][0] -= rate * blame * x[0]
        hw[j][1] -= rate * blame * x[1]
        hb[j] -= rate * blame
    ob -= rate * error


examples = [([0, 0], 0), ([0, 1], 1), ([1, 0], 1), ([1, 1], 0)]
for i in range(4000):
    for x, want in examples:
        learn(x, want, 0.3)

for x, want in examples:
    answer = forward(x)[1]
    print(x, "->", round(answer, 3))
    check(f"answer for {x} is close to {want}", abs(answer - want) < 0.1, True)
finish()
