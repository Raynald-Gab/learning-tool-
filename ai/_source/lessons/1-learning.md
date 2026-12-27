PART How machines learn
@@@ a01 | What an AI is | Teach a small AI to tell two drawings apart, right here.
A normal program follows rules that a person wrote. An AI program finds its own rules from **examples**.

Try to write rules for "this drawing is a circle". Round, but how round? Closed, but what if there is a gap? It is hard to write down, yet you see it at once. Showing examples is easier than writing rules, and that is the whole idea.

## Teach one now

1. Draw a circle in the box and press **Save as circle**. Do that five times, a little different each time.
2. Do the same with a cross.
3. Draw something new. The bars show what the AI thinks it is.

:::lab draw circle,cross

Nothing was sent anywhere. The AI is a few thousand numbers in this page, and they change while you teach it.

## The four parts

Every AI in this course has the same four parts.

| Part | What it is | In the lab above |
|---|---|---|
| Data | The examples | Your drawings |
| Model | A formula with numbers that can change | The small network in this page |
| Loss | One number that says how wrong the model is | Low when it names your drawings correctly |
| Training | Changing the numbers until the loss is low | What happens when you press Save |

## Words you will hear

- **Machine learning** is finding rules from examples.
- A **neural network** is one kind of model. You will build one in lesson 6.
- A **language model** predicts the next piece of text. Chatbots are built on one. You will train a tiny one in lesson 11.

:::quiz
Draw a square in the lab. What does the AI say, and why does it not say "square"?
:::answer
It says circle or cross. Those are the only two answers it has ever seen. A model can only answer with what its training gave it, even when the right answer is "neither".
:::

@@@ a02 | A guess and a score | A model makes a guess. The loss says how wrong the guess is.
Suppose you know how many hours five students studied, and their scores. You want to guess the score of the next student.

| Hours | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Score | 52 | 61 | 70 | 79 | 88 |

## The model

The simplest model is a straight line:

```python
score = w * hours + b
```

`w` and `b` are the **parameters**, the numbers that training may change. `w` is how much one more hour helps. `b` is the score with no study at all. Big language models work with billions of parameters, but they are also just numbers like these.

## The loss

For each student, take the guess minus the real score. That is the **error**. Square it, so that minus and plus do not cancel out, then take the average. This is the **mean squared error**.

Move the sliders and make the loss as small as you can.

:::lab line manual

:::quiz
With `w = 0` and `b = 70` the line is flat. What is the error for the student who studied 1 hour?
:::answer
The guess is 70 and the real score is 52, so the error is 70 - 52 = 18. Squared, it adds 324 before the average is taken.
:::

=== ex02_loss | Guess and loss | 1
Finish two functions. `predict` returns the guess of the line. `loss` returns the mean squared error over all students.
--- hint
Inside the loop in `loss`, the error is `predict(x, w, b) - y`. Add its square to `total`.
--- code
from check import check, finish

hours = [1, 2, 3, 4, 5]
scores = [52, 61, 70, 79, 88]


def predict(x, w, b):
    #>> # TODO: return w times x, plus b
    #>> return 0
    return w * x + b
    #<<


def loss(w, b):
    total = 0
    for x, y in zip(hours, scores):
        #>> # TODO: find the error of this student and add its square to total
        #>> pass
        error = predict(x, w, b) - y
        total += error ** 2
        #<<
    return total / len(hours)


check("predict(3, 10, 40)", predict(3, 10, 40), 70)
check("loss of a flat line", loss(0, 70), 162)
check("loss of the best line", loss(9, 43), 0)
finish()

@@@ a03 | Learning, step by step | The model improves itself by walking downhill.
Moving sliders by hand works for two numbers. It does not work for a million. The model needs to know which way to move each number.

## The slope

Change `w` a tiny bit and look at the loss. If the loss goes up, move `w` the other way. The **gradient** says this for every parameter: which way is up, and how steep it is. Then you take a small step down. Repeat, and you have **gradient descent**.

Picture a hill in thick fog. You cannot see the valley, but you feel the slope under your feet, so you step downhill.

:::lab line learn

For our line, the gradient comes from a little calculus. You can use it without proving it:

```python
slope_w = average of 2 * error * x
slope_b = average of 2 * error
w = w - rate * slope_w
b = b - rate * slope_b
```

## The learning rate

`rate` is the size of a step. Try the biggest rate in the lab: the loss jumps up and the line flies away, because each step goes past the valley and lands higher on the other side. Too small, and training takes forever.

:::quiz
The loss goes 40, 90, 300, 2000. What do you change first?
:::answer
Make the learning rate smaller. A loss that keeps growing nearly always means that the steps are too big.
:::

=== ex03_learn | Make it learn | 2
Finish `step`. It gets the current `w` and `b` and returns slightly better ones. The program then calls it 2,000 times, and the model should find `w = 9` and `b = 43` by itself.
--- hint
Add `2 * error * x` to `slope_w` and `2 * error` to `slope_b` in the loop. After the loop, divide both by the number of students.
--- code
from check import check, finish

hours = [1, 2, 3, 4, 5]
scores = [52, 61, 70, 79, 88]


def step(w, b, rate):
    slope_w = 0
    slope_b = 0
    n = len(hours)
    for x, y in zip(hours, scores):
        error = w * x + b - y
        #>> # TODO: add this student's part to slope_w and slope_b
        slope_w += 2 * error * x
        slope_b += 2 * error
        #<<
    #>> # TODO: return the new w and b, one small step downhill
    #>> return w, b
    return w - rate * slope_w / n, b - rate * slope_b / n
    #<<


w, b = step(0, 0, 0.01)
check("w after one step", w, 4.56)
check("b after one step", b, 1.4)

w, b = 0, 0
for i in range(2000):
    w, b = step(w, b, 0.05)
    if i % 400 == 0:
        print(f"step {i}: w = {w:.2f}, b = {b:.2f}")

check("w after training", round(w, 1), 9.0)
check("b after training", round(b, 1), 43.0)
print("A student who studies 6 hours:", round(w * 6 + b))
finish()

@@@ a04 | A fair test | A model that only remembers its examples has learned nothing.
A student who memorises last year's answers gets full marks on last year's exam and fails the new one. Models do the same. It is called **overfitting**.

## Hide some examples

Split the data before you start.

- The **training set** is what the model learns from.
- The **test set** stays hidden until the end. Only this score tells you how the model does on something new.

The dots below are examples and the crosses are the hidden test. Give the curve more freedom and watch both errors.

:::lab fit

At 1 it is a straight line, which is too stiff. At 9 it goes through every dot and is badly wrong in between. The best model is where the **test** error is lowest, not the training error.

## What helps

- More examples, and more varied ones. This helps most.
- A smaller model.
- Stopping the training when the test error starts to rise.

## Look at your data

Most bad AI is made of bad data. Check for wrong labels, for examples that appear in both sets, and for groups that are missing. A face model trained mostly on light skin works worse on dark skin. Nobody wrote that rule. The data did.

:::quiz
A spam filter is right 95% of the time. In the test, 95% of the messages were normal. Is it good?
:::answer
You cannot tell. A filter that always says "normal" also gets 95%. Look at the two kinds of mistakes separately: spam that got through, and normal mail that was blocked.
:::

=== ex04_test | Split and measure | 1
Finish `split`, which keeps the last part of the data hidden, and `accuracy`, which returns the share of correct answers from 0 to 1. Then compare a model that memorises with a model that uses a simple rule.
--- hint
`data[:cut]` is everything before position `cut`, and `data[cut:]` is the rest. For `accuracy`, count the examples where `model(x) == y` and divide by how many there are.
--- code
from check import check, finish

# weight of a fruit in grams, and what it is
data = [(120, "calamansi bag"), (150, "mango"), (110, "calamansi bag"), (210, "mango"), (95, "calamansi bag"),
        (240, "mango"), (130, "calamansi bag"), (190, "mango"), (105, "calamansi bag"), (225, "mango")]


def split(data, share):
    cut = int(len(data) * share)
    #>> # TODO: return two lists, the part before cut and the part after it
    #>> return data, data
    return data[:cut], data[cut:]
    #<<


def accuracy(model, examples):
    right = 0
    for x, y in examples:
        #>> # TODO: count the correct answers
        #>> pass
        if model(x) == y:
            right += 1
        #<<
    return right / len(examples)


train, test = split(data, 0.6)
check("training examples", len(train), 6)
check("test examples", len(test), 4)

memory = dict(train)


def memoriser(x):
    return memory.get(x, "no idea")


def rule(x):
    return "mango" if x > 140 else "calamansi bag"


check("memoriser on the training set", accuracy(memoriser, train), 1.0)
check("memoriser on the test set", accuracy(memoriser, test), 0.0)
check("rule on the test set", accuracy(rule, test), 1.0)
finish()
