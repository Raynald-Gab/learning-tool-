PART Language
@@@ a08 | Words and feelings | Turn text into numbers by counting, and guess the mood of a message.
A model needs numbers, and text is letters. The simplest way out is to **count words**. If "sad" shows up often in sad messages, it is a clue.

This works in any language, also in Taglish, because the model learns from your examples. Change them and see.

:::lab mood

## How it decides

For every word, compare how common it is in the happy messages and in the sad ones. Then combine the clues of all words. This is called **naive Bayes**, and early spam filters used it. "Naive" because it treats every word on its own.

Two details matter:

- **Add one** to every count. Otherwise a word that was never seen in sad messages would make "sad" impossible, whatever the other words say.
- Add **logarithms** instead of multiplying many small chances, because a product of many tiny numbers becomes 0 in a computer.

:::quiz
Teach it "not happy" as a sad message. Why does it still struggle with "I am not happy"?
:::answer
It counts words and ignores their order. "Happy" pulls one way and "not" pulls a little the other way. To understand "not happy" together, a model has to look at words in their context. That is what the next lessons add.
:::

=== ex08_mood | A mood detector | 2
Finish `train`. It counts how often every word appears in each mood. The guessing part is ready and uses your counts.
--- hint
`counts[mood]` is a `Counter`. For each word in `text.lower().split()`, do `counts[mood][word] += 1`.
--- code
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
        #>> # TODO: count every word of text under its mood
        #>> pass
        for word in text.lower().split():
            counts[mood][word] += 1
        #<<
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

@@@ a09 | Guess the next word | A text generator in a few lines, built on counting.
Your phone suggests the next word. A chatbot does the same thing again and again: predict the next piece of text, add it, repeat.

You can do it by counting. Read a text, and write down for every word which words came after it. To write something new, start with a word and keep picking a word that followed it.

:::lab next

Paste your own text: song lyrics that you wrote, chat messages, an essay. More text gives better results.

## Memory

With a memory of one word it forgets everything before that. With two words the text reads better, but it copies more, because most pairs of words appear only once. Longer memory needs far more text. Counting stops being useful quickly, since nearly every long sentence is new. A neural network does better: it can treat **similar** contexts alike, even when it never saw the exact words.

:::quiz
The generator writes "the dog reads the river". Is that a bug?
:::answer
No. Every step was likely, because "the river" was in the text. It does not know what a river is. Bigger models are far better at this, but they also produce what is **likely**, which is not the same as what is **true**.
:::

=== ex09_next | A text generator | 2
Finish `build`. It returns a dictionary that gives, for every word, the list of words that came right after it. Keep repeats, so that common pairs are picked more often.
--- hint
Go through `zip(words, words[1:])`. That gives each word together with the next one. `table.setdefault(a, []).append(b)` makes the list when it is missing.
--- code
import random

from check import check, finish

text = """the cat sat on the mat . the dog sat on the rug . the cat saw the dog .
the dog saw a bird . a bird sat on the roof . the cat ran to the roof . the dog ran to the river ."""


def build(text):
    words = text.split()
    table = {}
    #>> # TODO: for each word, collect the words that come right after it
    for a, b in zip(words, words[1:]):
        table.setdefault(a, []).append(b)
    #<<
    return table


def write(table, start, length):
    words = [start]
    while len(words) < length and words[-1] in table:
        words.append(random.choice(table[words[-1]]))
    return " ".join(words)


small = build("a b a c a b")
check("after a", small.get("a"), ["b", "c", "b"])
check("after b", small.get("b"), ["a"])

table = build(text)
check("after sat", table.get("sat"), ["on", "on", "on"])
for i in range(3):
    print(">", write(table, "the", 12))
finish()

@@@ a10 | Inside a chatbot | Tokens, meaning as numbers, attention, and a bit of luck.
Models such as GPT, Gemini and Llama still predict the next piece of text. Four ideas make them so much better than counting.

## 1. Tokens

Text is cut into **tokens**, which are common pieces of words. A frequent word is one token and a rare one is several. The model sees token numbers, not letters. That is why it can slip when you ask how many times a letter appears in a word.

## 2. Embeddings

Every token gets a list of numbers, its **embedding**. Training moves words that are used in similar ways close together, so "mango" ends up near "papaya". The model can then use what it learned about one for the other.

## 3. Attention

In "The cat drank the milk because **it** was hungry", what is "it"? **Attention** lets each word look back at the words before it and take what it needs. Every word has a **query** (what am I looking for?) and every word has a **key** (what am I?). A good match gives a high share.

Tap a word to see where it looks. The numbers here were chosen by hand to show the idea. In a real model they are learned.

:::lab attention

A **transformer** is many layers of attention with small neural networks in between.

## 4. Choosing the next token

The model gives every token a score, softmax turns the scores into chances, and one is drawn at random. The **temperature** decides how daring the draw is.

:::lab temperature

## From text predictor to assistant

1. **Pretraining**: predict the next token on a huge amount of text. This takes thousands of chips and months.
2. **Fine-tuning**: learn from good examples of questions and answers.
3. **Feedback**: people and other models rate answers, and the model learns to give the better ones.

You cannot do step 1 at home for a big model. You can do it for a tiny one, in the next lesson, and you can build on a finished one, in lesson 12.

:::quiz
You ask the same question twice and get two different answers. Why?
:::answer
The next token is drawn at random from the chances, and one different token leads the rest another way. With a temperature near 0 the model takes the likeliest token nearly every time, and the answers become almost the same.
:::

=== ex10_attention | Attention by hand | 3
Finish `attention`. Compare the query with every key, turn the matches into shares with softmax, and return the shares together with the mix of the values.
--- hint
`matches = [dot(query, k) for k in keys]`, then `shares = softmax(matches)`. Position `i` of the mix is the sum of `share * value[i]` over all words.
--- code
import math

from check import check, finish


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def softmax(scores):
    powers = [math.exp(s) for s in scores]
    return [p / sum(powers) for p in powers]


def attention(query, keys, values):
    #>> # TODO: 1. one match per key, with dot  2. shares with softmax  3. mix the values by their shares
    #>> shares = [0 for k in keys]
    #>> mix = [0 for v in values[0]]
    matches = [dot(query, k) for k in keys]
    shares = softmax(matches)
    mix = [sum(s * v[i] for s, v in zip(shares, values)) for i in range(len(values[0]))]
    #<<
    return shares, mix


words = ["cat", "drank", "milk"]
keys = [[4, 0], [0, 0], [0, 4]]      # first number: is it an animal?  second: is it food?
values = [[1, 0], [0, 0], [0, 1]]
shares, mix = attention([1, 0], keys, values)   # "it" looks for an animal
for word, share in zip(words, shares):
    print(f"{word:6} {share:.0%}")

check("shares add up to 1", round(sum(shares), 6), 1.0)
check("share of cat", round(shares[0], 3), 0.965)
check("mix", [round(m, 3) for m in mix], [0.965, 0.018])
check("equal keys share equally", attention([1], [[2], [2]], [[0], [10]])[1], [5.0])
finish()

@@@ a11 | Train your own language model | A real one, tiny, that invents names letter by letter.
Now you put everything together: data, a network, softmax, gradient descent and drawing the next piece. The model reads names and learns to make up new ones.

## The plan

1. The pieces are single letters, plus a dot that means "start" or "end".
2. The model sees the last 3 letters and predicts the next one.
3. Cut every name into questions and answers. For "ana":

| It sees | It must predict |
|---|---|
| `...` | `a` |
| `..a` | `n` |
| `.an` | `a` |
| `ana` | `.` |

4. Train, then write names by drawing one letter at a time until it draws the dot.

## The loss for choices

For a choice, the loss is `-log(chance of the right letter)`. Certain and right gives 0. With 27 letters, pure guessing gives about 3.3, so anything well below that is learning.

> The real difference between this and a big model is size. This one has a few thousand parameters and 3 letters of memory. The big ones have billions, attention, and thousands of tokens of memory. The loop is the same.

## Make it yours

Change `NAMES` to dish names, places or usernames. A few hundred lines work better than sixty. Then try 48 hidden neurons, or more rounds, and watch the loss.

:::quiz
The loss is very low and the model only writes names from the list. What happened?
:::answer
Overfitting, from lesson 4. It memorised the list. Use more names, fewer neurons or fewer rounds.
:::

=== ex11_names | A name inventor | 3
Finish `questions`, which cuts one name into pairs of "last 3 letters" and "next letter". Everything else is ready. Training takes about ten seconds.
--- hint
Start with `seen = "..."`. For each letter of `name + "."`, add `(seen, letter)` to the list, then move along with `seen = seen[1:] + letter`.
--- code
import math
import random

from check import check, finish

NAMES = """maria ana liza rosa elena carmen teresa luz gloria corazon ligaya mayumi tala diwata amihan
jose juan pedro miguel andres emilio ramon carlos antonio rafael gabriel daniel marco paolo
angelo jericho joshua john mark james christian nathan ethan liam noah lucas
angelica bianca camille danica erika francine hannah isabel jasmine katrina lorraine
nicole patricia samantha trisha vanessa althea andrea princess""".split()
LETTERS = ".abcdefghijklmnopqrstuvwxyz"
HIDDEN = 24


def questions(name):
    pairs = []
    #>> # TODO: add (the 3 letters seen so far, the next letter) for every letter, and for the final dot
    seen = "..."
    for letter in name + ".":
        pairs.append((seen, letter))
        seen = seen[1:] + letter
    #<<
    return pairs


check("questions for ana", questions("ana"), [("...", "a"), ("..a", "n"), (".an", "a"), ("ana", ".")])
if not questions("ana"):
    finish()
    raise SystemExit

random.seed(3)
small = lambda: random.uniform(-0.1, 0.1)
# into[place][letter] holds the weights from that letter in that place to every hidden neuron
into = [[[small() for _ in range(HIDDEN)] for _ in LETTERS] for _ in range(3)]
out = [[small() for _ in range(HIDDEN)] for _ in LETTERS]
bias = [0.0] * 27


def forward(seen):
    rows = [into[p][LETTERS.index(c)] for p, c in enumerate(seen)]
    hidden = [math.tanh(a + b + c) for a, b, c in zip(*rows)]
    scores = [sum(w * h for w, h in zip(out[n], hidden)) + bias[n] for n in range(27)]
    top = max(scores)
    powers = [math.exp(s - top) for s in scores]
    total = sum(powers)
    return rows, hidden, [p / total for p in powers]


def learn(seen, letter, rate):
    rows, hidden, chances = forward(seen)
    k = LETTERS.index(letter)
    blame = [0.0] * HIDDEN
    for n in range(27):
        error = chances[n] - (n == k)
        weights = out[n]
        for j in range(HIDDEN):
            blame[j] += error * weights[j]
            weights[j] -= rate * error * hidden[j]
        bias[n] -= rate * error
    for j in range(HIDDEN):
        step = rate * blame[j] * (1 - hidden[j] ** 2)
        for row in rows:
            row[j] -= step
    return -math.log(chances[k])


def invent():
    seen, name = "...", ""
    while len(name) < 12:
        letter = random.choices(LETTERS, forward(seen)[2])[0]
        if letter == ".":
            break
        name += letter
        seen = seen[1:] + letter
    return name


examples = [pair for name in NAMES for pair in questions(name)]
print(len(examples), "questions from", len(NAMES), "names")
first = last = 0
for turn in range(40):
    random.shuffle(examples)
    last = sum(learn(seen, letter, 0.1) for seen, letter in examples) / len(examples)
    first = first or last
    if turn % 8 == 0 or turn == 39:
        print(f"round {turn + 1}: loss {last:.2f}")

print("New names:", ", ".join(invent() for _ in range(10)))
check("the loss went down a lot", last < first * 0.7, True)
finish()
