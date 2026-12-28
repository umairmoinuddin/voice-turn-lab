# Can a voice assistant stop answering in time?

A user asks about a lost badge and immediately changes the question to a laptop return. The earlier answer may arrive after the new question. Should it still play?

## Quick start

Run the automated checks with Node.js 22 or newer.

    node --test

## Try the interruption

Open [index.html](index.html) from a local copy. For microphone testing, serve the directory on loopback with `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. Choose **Ask**, then **Interrupt** within 700 ms. The late badge result should stay silent. Ask **return laptop** and expect source P-21. A combined request for a lost badge and a laptop return should prompt clarification.

Typed input works without speech. Microphone and speech playback are optional and depend on browser support. Speech features may transmit audio or text to browser services. Only use fictional questions. The application keeps event timings in memory and does not store recordings.

~~~mermaid
stateDiagram-v2
 [*] --> Listening
 Listening --> Retrieving: final transcript
 Retrieving --> Speaking: current turn only
 Speaking --> Done: current turn only
 Listening --> Cancelled
 Retrieving --> Cancelled
 Speaking --> Cancelled
~~~

## Architecture decision

Cancelling playback alone leaves pending retrieval and recognition callbacks alive. Each new turn advances an ID before cancelling audio. Every asynchronous callback checks the current ID and state. The three policy cards are retrieved by keyword match. A partial question or negation can still be misunderstood.

Tests reject 100 interrupted retrievals, exercise duplicate transcripts and use a simulated browser adapter to verify only the latest reply plays. The 700 ms delay is injected to make races visible. The speaking state indicates dispatch, even in text mode. No live speech accuracy or acoustic latency is claimed. A production trial would measure time to first audible sample, interruption latency and transcription error across browsers and accents.

## Provenance

Independent, AI-assisted portfolio prototype inspired by the **Realtime Voice AI Agent with RAG** topic in Krish Naik Academy. All examples are synthetic. The implementation contains no downloaded course code, customer records or employer assets.
