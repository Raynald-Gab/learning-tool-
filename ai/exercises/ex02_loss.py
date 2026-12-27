"""2. Guess and loss

Finish two functions. predict returns the guess of the line. loss returns the mean squared error over all students.
"""
from check import check, finish

hours = [1, 2, 3, 4, 5]
scores = [52, 61, 70, 79, 88]


def predict(x, w, b):
    # TODO: return w times x, plus b
    return 0


def loss(w, b):
    total = 0
    for x, y in zip(hours, scores):
        # TODO: find the error of this student and add its square to total
        pass
    return total / len(hours)


check("predict(3, 10, 40)", predict(3, 10, 40), 70)
check("loss of a flat line", loss(0, 70), 162)
check("loss of the best line", loss(9, 43), 0)
finish()
