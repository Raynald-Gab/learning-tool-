"""14. Grade your AI

Finish is_correct and grade. When both are right and Ollama is running, the models in MODELS take the exam and you see their scores. Replace the questions with your own later.
"""
import re

from check import check, finish
from local_ai import ask, has_model, is_running

MODELS = ["llama3.2", "gemma4:e2b"]  # the ones you want to compare

# a question, and one word or number that a correct answer must contain
EXAM = [
    ("What is 17 * 23? Answer with the number only.", "391"),
    ("Which protocol gives a computer its IP address automatically? Answer with the short name only.", "DHCP"),
    ("Which port does HTTPS use? Answer with the number only.", "443"),
    ("How many computers can get an address in a /30 network? Answer with the number only.", "2"),
    ("Write the binary number 1010 as a decimal number. Answer with the number only.", "10"),
    ("Which Java keyword makes a new object? Answer with one word.", "new"),
    ("How many times is the letter r in the word strawberry? Answer with the number only.", "3"),
    ("A bat and a ball cost 110 pesos together. The bat costs 100 pesos more than the ball. "
     "How many pesos is the ball? Answer with the number only.", "5"),
    ("Ano sa English ang kutsara? Isang salita lang.", "spoon"),
    ("Which is heavier, 1 kilo of iron or 1 kilo of cotton? Answer iron, cotton or same.", "same"),
]


def is_correct(answer, expected):
    """True when expected is one of the words of the answer. Capital letters do not matter."""
    words = re.findall(r"\w+", answer.lower().replace(",", ""))
    # TODO: return True when expected, in small letters, is in words
    return False


def grade(ask_model):
    """Asks every question. Returns the score from 0 to 100, and a list of the wrong answers."""
    right, wrong = 0, []
    for question, expected in EXAM:
        answer = ask_model(question)
        # TODO: add 1 to right when the answer is correct, otherwise append (question, answer) to wrong
        pass
    return round(100 * right / len(EXAM)), wrong


check("a sentence with the right number", is_correct("The answer is 391.", "391"), True)
check("capital letters do not matter", is_correct("It is dhcp", "DHCP"), True)
check("1391 is not 391", is_correct("1391", "391"), False)
check("somebody who knows everything", grade(dict(EXAM).get), (100, []))
score, wrong = grade(lambda question: "2")
check("somebody who always says 2", score, 10)
check("wrong answers of that person", len(wrong), 9)

if finish() and is_running():
    for model in MODELS:
        if not has_model(model):
            print(f"\n{model} is not on this computer yet. Type: ollama pull {model}")
            continue
        print(f"\n{model} is taking the exam. This can take a few minutes.")
        score, wrong = grade(lambda question: ask([{"role": "user", "content": question}], model, temperature=0))
        print(f"{model}: {score}%")
        for question, answer in wrong:
            print("  wrong:", question, "->", " ".join(answer.split())[:60])
