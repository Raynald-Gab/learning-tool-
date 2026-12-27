"""8. A mood detector

Finish train. It counts how often every word appears in each mood. The guessing part is ready and uses your counts.
"""
import math
from collections import Counter

from check import check, finish

messages = [
    ("ang saya ko today", "happy"), ("i passed the exam yes", "happy"), ("sobrang saya thank you", "happy"),
    ("best day ever with friends", "happy"), ("ang lungkot ko today", "sad"), ("i failed the exam", "sad"),
    ("sobrang pagod and lungkot", "sad"), ("i miss my friends", "sad"),
]


def train(messages):
    counts = {"happy": Counter(), "sad": Counter()}
    for text, mood in messages:
        # TODO: count every word of text under its mood
        pass
    return counts


def guess(text, counts):
    every_word = set(counts["happy"]) | set(counts["sad"])
    best, best_score = None, -math.inf
    for mood, words in counts.items():
        total = sum(words.values()) + len(every_word) + 1
        score = sum(math.log((words[w] + 1) / total) for w in text.lower().split())
        if score > best_score:
            best, best_score = mood, score
    return best


counts = train(messages)
check("'saya' in happy messages", counts["happy"]["saya"], 2)
check("'exam' in sad messages", counts["sad"]["exam"], 1)
check("mood of 'saya with friends'", guess("saya with friends", counts), "happy")
check("mood of 'i failed'", guess("i failed", counts), "sad")
check("mood of 'lungkot'", guess("lungkot", counts), "sad")
finish()
