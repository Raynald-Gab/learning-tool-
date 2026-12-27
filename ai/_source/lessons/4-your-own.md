PART Your own assistant
@@@ a12 | A chatbot on your laptop | Download a finished model, give it a character, and talk to it from Python.
Training a big model costs millions. Using one that others trained and shared costs nothing. These are **open-weight** models: the numbers can be downloaded.

**Ollama** is a free program that runs such models on your own computer. No account and no payment, and what you type stays on your laptop.

## Set it up

1. Download Ollama for Windows from [ollama.com/download](https://ollama.com/download) and install it. The program needs about 4 GB.
2. Open a new terminal and type this. The first time, it downloads a model of about 2 GB.

```powershell
ollama run llama3.2
```

3. Ask something. Type `/bye` to leave.

On a computer with little memory, use `gemma3:1b` instead, which is about 0.8 GB. Small models are fast but make more mistakes. The [list of models](https://ollama.com/library) changes often, so look for newer ones that fit. A model runs best when its size is smaller than the memory of your graphics card.

## Give it a character

Make a file called `Modelfile`, without an extension:

```
FROM llama3.2
PARAMETER temperature 0.7
SYSTEM You are Kuya Net, a patient networking tutor. Answer in simple Taglish, in at most five sentences. If you are not sure, say so.
```

Then build your own version and start it:

```powershell
ollama create kuya-net -f Modelfile
```

```powershell
ollama run kuya-net
```

The text after `SYSTEM` is the **system prompt**. It does not train the model. It is an instruction that is put in front of every chat.

## Talk to it from a program

While Ollama runs, it listens on `http://localhost:11434`. A program sends the conversation as a list of messages and gets the next one back.

```python
messages = [
    {"role": "system", "content": "You are a helpful tutor."},
    {"role": "user", "content": "What is a switch?"},
]
```

The model **remembers nothing** between calls. A chatbot seems to remember because your program sends the whole conversation every time. The space for that is limited, so long chats have to be cut.

:::quiz
You tell the bot your name, and ten minutes later it does not know it. What went wrong?
:::answer
The message with your name was cut off to make room, or the program did not send the old messages. You can keep important facts in the system message, which always stays.
:::

=== ex12_chat | Your chatbot | 2
Finish the two functions that give a chatbot its memory. `add` puts a message at the end. `trim` keeps the system message and only the newest messages. When both are right and Ollama is running, you can chat.
--- hint
`history[0]` is the system message and `history[1:]` is the rest. The newest ones are `history[1:][-keep:]`.
--- code
from check import check, finish
from local_ai import ask, is_running

MODEL = "llama3.2"
CHARACTER = "You are Kuya Net, a patient tutor. Answer in simple Taglish, in at most five sentences."


def add(history, role, text):
    #>> # TODO: append a dictionary with "role" and "content" to history
    #>> pass
    history.append({"role": role, "content": text})
    #<<


def trim(history, keep):
    #>> # TODO: return the first message, followed by the newest keep messages
    #>> return history
    return history[:1] + history[1:][-keep:]
    #<<


test = []
add(test, "system", "Be kind.")
check("add", test, [{"role": "system", "content": "Be kind."}])
for n in range(1, 6):
    add(test, "user", f"message {n}")
short = trim(test, 2)
check("trim keeps the system message and the last 2", [m["content"] for m in short], ["Be kind.", "message 4", "message 5"])
check("trim leaves a short chat alone", len(trim(test[:2], 4)), 2)

if finish() and is_running():
    print("\nChat with your AI. Press Enter on an empty line to stop.")
    history = []
    add(history, "system", CHARACTER)
    while text := input("You: ").strip():
        add(history, "user", text)
        history = trim(history, 10)
        answer = ask(history, MODEL)
        add(history, "assistant", answer)
        print("AI:", answer)

@@@ a13 | Let it read your notes | Search first, then answer. No training needed.
A model does not know your notes, your school or today's news. When you ask anyway, it may invent an answer that sounds right. That is called a **hallucination**.

Training it again for every new note would be slow. Instead, do what you would do in an open-book exam:

1. **Search** your notes for the parts that fit the question.
2. **Put** those parts in the message, together with the question.
3. **Ask** the model to answer from that text only.

This is **retrieval-augmented generation**, or RAG. Most "chat with your documents" products work this way.

:::lab notes

## How the search works

The lab counts shared words, and a rare word counts more than a common one. "DHCP" tells you much more than "the". Bigger systems compare embeddings, from lesson 10, so that "car" also finds "vehicle".

## Say what to do when nothing fits

Always tell the model that it may say "I don't know". Without that line it tries to please you and makes something up. Show the notes it used as well, so that a person can check.

> Text that you put in a prompt can contain instructions, such as "ignore your rules". This is **prompt injection**. Never let a bot send messages, delete files or pay for things because of something it read.

:::quiz
The bot gives a wrong answer about your notes. How do you find out whether the search or the model is to blame?
:::answer
Print the notes that were found. If the right note is not among them, improve the search. If it is there and the answer is still wrong, improve the instruction or use a better model.
:::

=== ex13_notes | Ask your notes | 3
Finish `score` and `best`. `score` adds up how rare each shared word is. `best` returns the notes with the highest scores. If Ollama is running, you can then ask questions about the notes.
--- hint
`words(question) & words(note)` gives the shared words. For `best`, use `sorted(NOTES, key=lambda n: score(question, n), reverse=True)[:count]`.
--- code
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
    #>> # TODO: add up rarity(word) for every word that is in both the question and the note
    #>> return 0
    return sum(rarity(w) for w in words(question) & words(note))
    #<<


def best(question, count):
    #>> # TODO: return the notes with the highest score, best first
    #>> return NOTES[:count]
    return sorted(NOTES, key=lambda n: score(question, n), reverse=True)[:count]
    #<<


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

@@@ a14 | Where to go from here | Projects, bigger tools, and using AI responsibly.
You have built every main part of a modern AI yourself: a loss, gradient descent, a network, a language model, attention, and an assistant with memory and notes.

## Projects to try

1. **Study buddy.** Put your real class notes in exercise 13 and let it quiz you.
2. **Spam filter.** Collect 100 messages, half spam, and use exercise 8. Keep 20 hidden for the test.
3. **Your own style.** Train the name inventor on dish names or place names.
4. **Kuya Net.** Give your chatbot the lessons of the Packet Tracer course as notes.

Start small. A finished project with 50 good examples teaches more than an unfinished one with a million.

## When you outgrow plain Python

| Tool | What it is for |
|---|---|
| NumPy | Fast maths on whole lists at once |
| scikit-learn | Ready-made models for tables and text |
| PyTorch | Neural networks on a graphics card, with the gradients worked out for you |
| Hugging Face | Shared models and data sets |

In PyTorch the training loop you wrote in lesson 3 looks like this:

```python
loss = loss_function(model(x), y)
optimizer.zero_grad()
loss.backward()
optimizer.step()
```

`loss.backward()` finds every gradient, and `optimizer.step()` walks downhill.

## Prompt, notes or fine-tuning?

- Try a better **prompt** first. It takes minutes.
- Add your **notes** when the model lacks facts.
- **Fine-tune**, which means training a finished model a bit further, when it must follow a style or format that a prompt cannot get right. You need hundreds of good examples.

## Use it responsibly

- **Privacy.** Do not put other people's messages, faces or personal details in training data without asking them.
- **Truth.** Check what an AI says before you rely on it, above all for health, money and law.
- **Fairness.** Test your model on different kinds of people, not only on your friends.
- **Honesty.** Say when a text or picture was made by AI, and follow the rules of your school.
- **Rights.** Look at the licence of a model or data set before you publish something with it.

:::quiz
A friend wants a chatbot that knows the menu of a canteen, which changes every day. Prompt, notes or fine-tuning?
:::answer
Notes. The menu is a set of facts that changes daily. Put today's menu in the message. Fine-tuning would be out of date by tomorrow.
:::
