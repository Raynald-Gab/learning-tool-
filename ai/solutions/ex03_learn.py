from check import check, finish

hours = [1, 2, 3, 4, 5]
scores = [52, 61, 70, 79, 88]


def step(w, b, rate):
    slope_w = 0
    slope_b = 0
    n = len(hours)
    for x, y in zip(hours, scores):
        error = w * x + b - y
        slope_w += 2 * error * x
        slope_b += 2 * error
    return w - rate * slope_w / n, b - rate * slope_b / n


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
