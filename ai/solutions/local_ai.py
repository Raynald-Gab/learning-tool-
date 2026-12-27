"""Talks to Ollama, the program that runs a model on your own computer. See lessons 12 to 14."""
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


def has_model(model):
    """True when this model was downloaded."""
    with urllib.request.urlopen(ADDRESS + "/api/tags", timeout=10) as reply:
        names = [m["name"] for m in json.load(reply)["models"]]
    return model in names or model + ":latest" in names


def chat(messages, model, **more):
    """Sends the whole conversation and returns the next message as a dictionary."""
    body = json.dumps({"model": model, "messages": messages, "stream": False, **more}).encode()
    request = urllib.request.Request(ADDRESS + "/api/chat", body, {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=300) as reply:
            return json.load(reply)["message"]
    except urllib.error.HTTPError as problem:
        if problem.code == 404:
            text = f"(The model {model} is not on this computer yet. Type: ollama pull {model})"
        else:
            text = f"(Ollama answered with an error: {problem.read().decode(errors='replace')[:200]})"
    except OSError:
        text = "(No answer from Ollama. Is it still running?)"
    return {"role": "assistant", "content": text}


def ask(messages, model, temperature=None):
    """Like chat, but returns only the text of the next message."""
    more = {} if temperature is None else {"options": {"temperature": temperature}}
    return chat(messages, model, **more)["content"].strip()
