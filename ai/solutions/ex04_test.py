from check import check, finish

# weight of a fruit in grams, and what it is
data = [(120, "calamansi bag"), (150, "mango"), (110, "calamansi bag"), (210, "mango"), (95, "calamansi bag"),
        (240, "mango"), (130, "calamansi bag"), (190, "mango"), (105, "calamansi bag"), (225, "mango")]


def split(data, share):
    cut = int(len(data) * share)
    return data[:cut], data[cut:]


def accuracy(model, examples):
    right = 0
    for x, y in examples:
        if model(x) == y:
            right += 1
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
