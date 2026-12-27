"""Compares your answers with the expected ones. The exercises use it; you do not need to change it."""
_results = []


def _same(a, b):
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(_same(x, y) for x, y in zip(a, b))
    if isinstance(a, float) or isinstance(b, float):
        return isinstance(a, (int, float)) and isinstance(b, (int, float)) and abs(a - b) < 1e-6
    return a == b


def check(name, got, expected):
    ok = _same(got, expected)
    _results.append(ok)
    print("PASS " if ok else "FAIL ", name)
    if not ok:
        print("       expected", repr(expected))
        print("       but got ", repr(got))


def finish():
    good = sum(_results)
    print(f"\n{good} of {len(_results)} checks passed.")
    if good == len(_results):
        print("Well done. Tick this exercise on the page.")
    return good == len(_results)
