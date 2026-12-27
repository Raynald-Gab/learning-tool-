"""Talks to Ollama, the program that runs a model on your own computer. See lesson 12."""
import json
import urllib.error
import urllib.request

ADDRESS = "http://localhost:11434"


def is_running():
    try:
        urllib.request.urlopen(ADDRESS, timeout=2).close()
        return True
    except OSError:
        print("\nTo chat, install and start Ollama first. Lesson 12 shows how.")
        return False


def ask(messages, model):
    """Sends the whole conversation and returns the text of the next message."""
    body = json.dumps({"model": model, "messages": messages, "stream": False}).encode()
    request = urllib.request.Request(ADDRESS + "/api/chat", body, {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=300) as reply:
            return json.load(reply)["message"]["content"].strip()
    except urllib.error.HTTPError as problem:
        if problem.code == 404:
            return f"(The model {model} is not on this computer yet. Type: ollama pull {model})"
        return f"(Ollama answered with an error: {problem.code})"
    except OSError:
        return "(No answer from Ollama. Is it still running?)"
