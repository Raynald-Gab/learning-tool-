PART Neural networks
@@@ a05 | One neuron | A neuron weighs its inputs and answers with a number from 0 to 1.
Until now the model guessed a number. Often you want a decision: spam or not, cat or dog. A single **neuron** can do that.

## What it does

1. Multiply each input by its own **weight**.
2. Add everything up, plus a **bias**.
3. Squeeze the result to a number between 0 and 1 with the **sigmoid** function.

```python
total = w1 * x1 + w2 * x2 + bias
answer = 1 / (1 + math.exp(-total))
```

An answer of 0.9 means "quite sure yes" and 0.5 means "no idea". A big weight says that an input matters. A weight below zero says that the input speaks against it.

## One neuron draws one straight line

The background shows what the neuron would answer at every place. Tap to add your own points, or pick a pattern.

:::lab net 0

**Two groups** works well. Now choose **Crossed**. One neuron can only cut the plane with one straight line, and no line separates these. For that you need more neurons.

:::quiz
A neuron has the weights 5 for "contains the word FREE" and -4 for "sender is in my contacts". What did it learn?
:::answer
The word FREE is a sign of spam, and a known sender is a sign that it is not spam. When both are true they nearly cancel out, and the bias decides.
:::

=== ex05_neuron | Build a neuron | 2
Write `sigmoid` and `neuron`. The program then trains your neuron to answer 1 only when both inputs are 1.
--- hint
`neuron` returns `sigmoid(...)` of `inputs[0] * weights[0] + inputs[1] * weights[1] + bias`.
--- code
import math

from check import check, finish


def sigmoid(x):
    #>> # TODO: return 1 divided by (1 plus e to the power of -x). Use math.exp
    #>> return 0
    return 1 / (1 + math.exp(-x))
    #<<


def neuron(inputs, weights, bias):
    #>> # TODO: weigh the two inputs, add the bias, and squeeze the total with sigmoid
    #>> return 0
    total = inputs[0] * weights[0] + inputs[1] * weights[1] + bias
    return sigmoid(total)
    #<<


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

@@@ a06 | A neural network | Neurons in layers can learn shapes that one neuron cannot.
Put several neurons side by side, and give their answers to another neuron. The middle ones are a **hidden layer**, and the whole thing is a **neural network**.

Each hidden neuron draws its own line. The last neuron combines the lines into a shape.

:::lab net 4

- **Crossed** needs at least 2 hidden neurons. With 4 it nearly always works.
- **Ring** needs 3 or more, to fence in the middle.
- Try 1 hidden neuron, then 8, on the same pattern.

## How the hidden neurons learn

The last neuron knows its error. A hidden neuron does not have a "right answer" of its own, so the error is passed back to it: a neuron with a big weight to the answer gets a big share of the blame. This is **backpropagation**. It gives you the gradient for every weight, and then you step downhill as in lesson 3.

```python
output_error = answer - want
blame = output_error * weight_to_output * slope_of_hidden_neuron
```

## Why the squeeze matters

Without the squeezing function, a stack of layers could be worked out to one single line. The bend in the function is what makes depth useful.

:::quiz
Training starts with random weights. Why not start with all zeros?
:::answer
All hidden neurons would then be the same, get the same blame, and change in the same way. They would stay copies of each other, and you would have one neuron.
:::

=== ex06_network | A network from nothing | 3
This network has 2 inputs, 4 hidden neurons and 1 output. The backward part is written for you. Finish `forward`, which works out the hidden neurons and the answer. Then it learns the crossed pattern, which one neuron cannot do.
--- hint
Hidden neuron `j` is `math.tanh(x[0] * hw[j][0] + x[1] * hw[j][1] + hb[j])`. The total for the output is the sum of `hidden[j] * ow[j]`, plus `ob`.
--- code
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
    #>> # TODO: fill hidden[j] for every j, using math.tanh
    #>> # TODO: add hidden[j] * ow[j] for every j to total, then add ob
    for j in range(H):
        hidden[j] = math.tanh(x[0] * hw[j][0] + x[1] * hw[j][1] + hb[j])
        total += hidden[j] * ow[j]
    total += ob
    #<<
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

@@@ a07 | Seeing pictures | A picture is a grid of numbers, and a network can read numbers.
A computer stores a picture as numbers, one for every dot. 0 is empty and 1 is full ink. The lab below shrinks your drawing to 16 by 16 dots, so the network gets 256 inputs. In lesson 6 it had two. Nothing else changes.

:::lab draw one,two,three

Change the names to anything you like: letters, a heart, your signature. If it mixes two things up, add more examples of exactly those two.

## More than two answers

Give the network one output for each possible answer. The outputs are any numbers, so **softmax** turns them into chances that add up to 1:

```python
powers = [math.exp(s) for s in scores]
chances = [p / sum(powers) for p in powers]
```

## How the big ones do it

Networks for photos slide small filters over the picture. The first layers find edges, the next ones find corners and textures, and later ones find eyes or wheels. That is a **convolutional network**. Newer ones cut the picture into tiles and use attention, which is in lesson 10.

:::quiz
You train with drawings in the middle of the box only. What happens with a small drawing in a corner?
:::answer
A plain network would fail, because other inputs light up. The lab avoids this: it cuts out your drawing and enlarges it first. Preparing the data is often easier than a cleverer model.
:::

=== ex07_letters | Read tiny letters | 2
The letters L, T and O are drawn on a grid of 5 by 5. Write `softmax`. The program trains a one-layer network and then tests it on letters with a wrong dot in them.
--- hint
Make a list with `math.exp(s)` for each score. Add them up once, then divide each one by that sum.
--- code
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
    #>> # TODO: return chances that add up to 1
    #>> return [0 for s in scores]
    powers = [math.exp(s) for s in scores]
    total = sum(powers)
    return [p / total for p in powers]
    #<<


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
