"""12. Your chatbot

Finish the two functions that give a chatbot its memory. add puts a message at the end. trim keeps the system message and only the newest messages. When both are right and Ollama is running, you can chat.
"""
from check import check, finish
from local_ai import ask, is_running

MODEL = "llama3.2"
CHARACTER = "You are Kuya Net, a patient tutor. Answer in simple Taglish, in at most five sentences."


def add(history, role, text):
    # TODO: append a dictionary with "role" and "content" to history
    pass


def trim(history, keep):
    # TODO: return the first message, followed by the newest keep messages
    return history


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
