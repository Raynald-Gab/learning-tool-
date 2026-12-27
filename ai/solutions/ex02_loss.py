from check import check, finish

hours = [1, 2, 3, 4, 5]
scores = [52, 61, 70, 79, 88]


def predict(x, w, b):
    return w * x + b


def loss(w, b):
    total = 0
    for x, y in zip(hours, scores):
        error = predict(x, w, b) - y
        total += error ** 2
    return total / len(hours)


check("predict(3, 10, 40)", predict(3, 10, 40), 70)
check("loss of a flat line", loss(0, 70), 162)
check("loss of the best line", loss(9, 43), 0)
finish()
