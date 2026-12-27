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

On a computer with little memory, use `gemma3:1b` instead, which is about 0.8 GB. Small models are fast but make more mistakes. The [list of models](https://ollama.com/library) changes often, so look for newer ones that fit. Lesson 14 shows stronger ones and how to compare them.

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

@@@ a14 | Make your AI stronger | An exam, a better model, clear instructions, and real tools.
A model on your laptop will not beat the biggest ones at everything. It can become very good at **one job**, such as tutoring you in networking.

First measure how good it is now. Then try three things, and measure again after each one.

## Give it an exam first

"It feels smarter" is not a measurement. Write ten questions that you know the answers to, and give every version of your AI the same exam. This is the hidden test of lesson 4 again.

- Change **one thing at a time**, so that you know what helped.
- Include questions that it gets wrong today. An exam that everybody passes tells you nothing.

The first exercise below does this for you.

## 1. Take the strongest model that fits

Bigger models usually know more and make fewer mistakes. These four come from the same maker and took the same hard exam, called MMLU-Pro:

| Model | Download | Score | Graphics memory |
|---|---|---|---|
| `gemma4:e2b` | 4.6 GB | 60% | 6 GB |
| `gemma4:e4b` | 6.6 GB | 69% | 8 GB |
| `gemma4:26b` | 16 GB | 83% | 24 GB |
| `gemma4:31b` | 19 GB | 85% | 24 GB |

The scores are from the maker, and the sizes are from December 2026. A model needs memory for its own size, and at least 1 GB more for the conversation.

To see what you have, press Ctrl+Shift+Esc, choose **Performance**, then **GPU**, and look at **Dedicated GPU memory**. Close games and other heavy programs first, because they use the same memory. Then download the model:

```powershell
ollama pull gemma4:e2b
```

While you chat with it, this shows where it runs:

```powershell
ollama ps
```

`100% GPU` is what you want. A mix of CPU and GPU also works, but more slowly. Another one to try is `qwen3.5:4b`, which is 3.3 GB. Let your exam decide which one stays.

> A name that ends in `-cloud` does not run on your laptop. What you type is then sent to other computers.

## 2. Give clear instructions

Say who it is, who it talks to, how long the answer may be, and what to do when it is not sure.

| Weak | Strong |
|---|---|
| You are helpful. | You are a networking tutor for a beginner. |
| Explain it well. | Use simple Taglish and at most five sentences. |
| Do not be wrong. | If you are not sure, say so and tell me where to look. |
| Teach me. | End with one question that checks if I understood. |

An example often works better than a rule. Put one question with a perfect answer at the start of the messages, and the model follows its style. For facts, use a low temperature such as 0.2.

## 3. Give it tools

A model predicts text, as you saw in lesson 10. It also predicts the result of a sum, and with big numbers that often goes wrong. You would take a calculator. A model can do that too.

:::lab tools

The model never runs anything itself. It only **asks**, and your program decides:

1. Your program sends the question together with a list of tools.
2. The model answers with the name of a tool and what to put in it.
3. Your program runs the tool and sends the result back.
4. The model uses the result to write its answer.

A model that keeps using tools until a task is finished is called an **agent**.

> Only give it tools that cannot do harm. Reading your notes is fine. Deleting files, sending messages or paying must always wait until you say yes.

:::quiz
Your tutor scores 60%. You change the model and the instructions together, and now it scores 80%. What did you learn?
:::answer
The new version is better, but you do not know why. Perhaps the model did all the work and the new instructions made it worse. Go back, and change one of the two at a time.
:::

=== ex14_exam | Grade your AI | 2
Finish `is_correct` and `grade`. When both are right and Ollama is running, the models in `MODELS` take the exam and you see their scores. Replace the questions with your own later.
--- hint
`is_correct` is one line: `return expected.lower() in words`. In `grade`, use `if is_correct(answer, expected):` to add 1 to `right`, and `else:` to append the pair `(question, answer)` to `wrong`.
--- code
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
    #>> # TODO: return True when expected, in small letters, is in words
    #>> return False
    return expected.lower() in words
    #<<


def grade(ask_model):
    """Asks every question. Returns the score from 0 to 100, and a list of the wrong answers."""
    right, wrong = 0, []
    for question, expected in EXAM:
        answer = ask_model(question)
        #>> # TODO: add 1 to right when the answer is correct, otherwise append (question, answer) to wrong
        #>> pass
        if is_correct(answer, expected):
            right += 1
        else:
            wrong.append((question, answer))
        #<<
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

=== ex14_tools | An AI with tools | 3
Your AI gets a calculator, the date, and a search in your own notes. Finish `run_tool`, which runs what the model asks for, and `talk`, which sends the result back until the model has an answer.

A stand-in model is used for the checks. When they pass and Ollama is running, you can chat with the real one. Put your own notes as `.txt` files in `ai/exercises/notes`. Git skips them, so they stay on your computer.
--- hint
A tool is a function in the dictionary `TOOLS`. With the name and a dictionary of inputs you call it like this: `TOOLS[name](**arguments)`. In `talk`, the content of the new message is `run_tool(name, arguments)`.
--- code
import ast
import operator
import re
from datetime import date
from pathlib import Path

from check import check, finish
from local_ai import chat, is_running

MODEL = "gemma4:e2b"  # llama3.2 can use tools too
CHARACTER = ("You are a patient tutor. Answer in simple Taglish. Use calculate for every sum, today for dates, "
             "and search_notes for questions about my notes or my classes. If you are not sure, say so.")
NOTES = Path(__file__).resolve().parent.parent / "exercises" / "notes"
SIGNS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}


# ---------- the tools ----------
def calculate(expression):
    """Only numbers and + - * / are allowed. Python's eval would run any code, so never use it here."""
    def work(part):
        if isinstance(part, ast.Constant) and isinstance(part.value, (int, float)):
            return part.value
        if isinstance(part, ast.BinOp) and type(part.op) in SIGNS:
            return SIGNS[type(part.op)](work(part.left), work(part.right))
        if isinstance(part, ast.UnaryOp) and isinstance(part.op, ast.USub):
            return -work(part.operand)
        raise ValueError("only numbers and + - * / are allowed")
    return work(ast.parse(expression.strip(), mode="eval").body)


def today():
    return date.today().strftime("%A, %d %B %Y")


def search_notes(words):
    """Returns the lines that share the most words with what the model is looking for."""
    wanted, found = set(re.findall(r"\w+", words.lower())), []
    for file in sorted(NOTES.glob("*.txt")):
        for line in file.read_text(encoding="utf-8", errors="replace").splitlines():
            shared = len(wanted & set(re.findall(r"\w+", line.lower())))
            if shared:
                found.append((shared, line.strip()))
    found.sort(key=lambda pair: pair[0], reverse=True)
    return "\n".join(line for shared, line in found[:5]) or "nothing found"


TOOLS = {"calculate": calculate, "today": today, "search_notes": search_notes}


def describe(name, what, **inputs):
    """Tells the model what a tool does, in the form that Ollama expects."""
    return {"type": "function", "function": {"name": name, "description": what, "parameters": {
        "type": "object", "required": list(inputs),
        "properties": {key: {"type": "string", "description": text} for key, text in inputs.items()}}}}


DESCRIPTIONS = [
    describe("calculate", "Works out a sum exactly", expression="The sum, for example 37 * (4 + 2)"),
    describe("today", "Gives the date and the day of the week of today"),
    describe("search_notes", "Finds lines in the notes of the user", words="One or two words to look for, for example DHCP"),
]


# ---------- your part ----------
def run_tool(name, arguments):
    """Runs the tool that the model asked for and returns the result as text."""
    if name not in TOOLS:
        return f"unknown tool: {name}"
    try:
        #>> # TODO: call the function TOOLS[name] with **arguments and return its result as text, with str(...)
        #>> return ""
        return str(TOOLS[name](**arguments))
        #<<
    except Exception as problem:  # the model reads this and can try again
        return f"error: {problem}"


def talk(history, ask_model):
    """Lets the model use tools until it gives a normal answer."""
    for _ in range(5):
        reply = ask_model(history)
        history.append(reply)
        calls = reply.get("tool_calls") or []
        if not calls:
            return reply["content"]
        for call in calls:
            name, arguments = call["function"]["name"], call["function"]["arguments"]
            #>> # TODO: append {"role": "tool", "tool_name": name, "content": the result of run_tool} to history
            #>> pass
            history.append({"role": "tool", "tool_name": name, "content": run_tool(name, arguments)})
            #<<
    return "(I stopped after five rounds of tools.)"


def stand_in(history):
    """Plays the model in the checks. It asks for the calculator once and then repeats the result."""
    if history[-1]["role"] == "user":
        return {"role": "assistant", "content": "", "tool_calls": [
            {"function": {"name": "calculate", "arguments": {"expression": "37 * 482"}}}]}
    return {"role": "assistant", "content": "The answer is " + history[-1]["content"]}


check("the calculator", run_tool("calculate", {"expression": "37 * 482"}), "17834")
check("a mistake comes back as text", run_tool("calculate", {"expression": "1 / 0"}), "error: division by zero")
check("code is refused", run_tool("calculate", {"expression": "open('x')"}), "error: only numbers and + - * / are allowed")
history = [{"role": "user", "content": "What is 37 * 482?"}]
check("the whole conversation", talk(history, stand_in), "The answer is 17834")
check("who spoke", [m["role"] for m in history], ["user", "assistant", "tool", "assistant"])

if finish() and is_running():
    print("\nTry: What is 37 * 482?   What day is it?   What do my notes say about DNS?")
    print("Press Enter on an empty line to stop.")
    history = [{"role": "system", "content": CHARACTER}]
    while question := input("You: ").strip():
        history.append({"role": "user", "content": question})
        start = len(history)
        answer = talk(history, lambda messages: chat(messages, MODEL, tools=DESCRIPTIONS))
        for message in history[start:]:
            if message["role"] == "tool":
                print(f"   used {message['tool_name']}: {message['content']}")
        print("AI:", answer)

@@@ a15 | Where to go from here | Projects, bigger tools, and using AI responsibly.
You have built every main part of a modern AI yourself: a loss, gradient descent, a network, a language model, attention, and an assistant with memory, notes and tools.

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
- Add a **tool** when it must calculate, search or know what day it is.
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
