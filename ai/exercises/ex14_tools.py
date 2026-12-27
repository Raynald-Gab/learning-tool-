"""14. An AI with tools

Your AI gets a calculator, the date, and a search in your own notes. Finish run_tool, which runs what the model asks for, and talk, which sends the result back until the model has an answer.

A stand-in model is used for the checks. When they pass and Ollama is running, you can chat with the real one. Put your own notes as .txt files in ai/exercises/notes. Git skips them, so they stay on your computer.
"""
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
        # TODO: call the function TOOLS[name] with **arguments and return its result as text, with str(...)
        return ""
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
            # TODO: append {"role": "tool", "tool_name": name, "content": the result of run_tool} to history
            pass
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
