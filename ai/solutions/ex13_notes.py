import math
import re

from check import check, finish
from local_ai import ask, is_running

NOTES = [
    "DHCP gives a computer its IP address automatically.",
    "DNS turns a name such as example.com into an IP address.",
    "A switch connects computers in the same network and uses MAC addresses.",
    "A router connects different networks and uses IP addresses.",
    "The networking exam is on Friday in room 204.",
]


def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def rarity(word):
    """High for a word that is in few notes, low for a common one."""
    return math.log(1 + len(NOTES) / (1 + sum(word in words(n) for n in NOTES)))


def score(question, note):
    return sum(rarity(w) for w in words(question) & words(note))


def best(question, count):
    return sorted(NOTES, key=lambda n: score(question, n), reverse=True)[:count]


def prompt(question):
    found = "\n".join("- " + n for n in best(question, 2))
    return f"Answer only from these notes. If the answer is not there, say you don't know.\n{found}\n\nQuestion: {question}"


check("no shared words", score("pizza", NOTES[0]), 0)
check("a rare word beats a common one", score("exam", NOTES[4]) > score("ip", NOTES[0]), True)
check("When is the exam?", best("When is the exam?", 1), [NOTES[4]])
check("What does DNS do?", best("What does DNS do?", 1), [NOTES[1]])
check("What does a switch use?", best("What does a switch use?", 1), [NOTES[2]])

if finish() and is_running():
    print("\nAsk about the notes. Press Enter on an empty line to stop.")
    while question := input("You: ").strip():
        print("AI:", ask([{"role": "user", "content": prompt(question)}], "llama3.2"))
