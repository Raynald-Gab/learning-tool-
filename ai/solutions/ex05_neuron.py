import math

from check import check, finish


def sigmoid(x):
    return 1 / (1 + math.exp(-x))


def neuron(inputs, weights, bias):
    total = inputs[0] * weights[0] + inputs[1] * weights[1] + bias
    return sigmoid(total)


check("sigmoid(0)", sigmoid(0), 0.5)
check("sigmoid(2)", round(sigmoid(2), 3), 0.881)
check("neuron", round(neuron([1, 2], [0.5, -1], 1), 3), 0.378)

examples = [([0, 0], 0), ([0, 1], 0), ([1, 0], 0), ([1, 1], 1)]
weights, bias = [0.0, 0.0], 0.0
for i in range(5000):
    for inputs, want in examples:
        error = neuron(inputs, weights, bias) - want
        weights[0] -= 0.5 * error * inputs[0]
        weights[1] -= 0.5 * error * inputs[1]
        bias -= 0.5 * error

for inputs, want in examples:
    answer = neuron(inputs, weights, bias)
    print(inputs, "->", round(answer, 3))
    check(f"answer for {inputs}", round(answer), want)
finish()
