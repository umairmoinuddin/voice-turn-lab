# Handling interruptions in a voice assistant

[![Can a stale answer reach playback? First request Lost badge, Interruption Laptop return, Badge callback Discard. The turn ID check discards the late badge result before playback.](story.png)](https://umairmoinuddin.github.io/voice-turn-lab/)

[Try the interruption lab](https://umairmoinuddin.github.io/voice-turn-lab/) · [Project walkthroughs](https://github.com/umairmoinuddin/umairmoinuddin/blob/main/PROJECTS.md)

**Voice agents · Agent tracing and observability · Cancellation tests**

Switch topics during an outstanding lookup and inspect the late result. This browser simulation tests turn ownership. [Receiver-side LiveKit measurements](https://github.com/umairmoinuddin/livekit-customer-360) cover audio buffering separately.

A user asks about a lost badge, then switches to a laptop return. If the badge lookup finishes late, the assistant can speak the wrong answer. I give each turn an ID and check it before accepting a transcript, a search result or a playback callback.

![Illustrative turn timeline showing a superseded badge reply dropped before playback](preview.png)

Try the [interactive demo](index.html) locally or inspect the [interruption tests](turns.test.js). The demo uses a deliberate delay so you can reproduce the race without a microphone.

## My engineering decisions

- **Design** — I designed the assistant so only the current conversation turn can start playback.
- **Implementation** — I implemented [turn IDs and cancellation checks](turns.js) and [tested delayed replies](turns.test.js) in a simulated conversation.
- **AI assistance** — I used AI to help develop the browser prototype and document its interruption sequence.
- **What failed** — In the simulated race, the badge lookup finished after the user switched to a laptop return. The turn check discarded the stale answer.
- **Before production** — I’d cancel the underlying request as well and measure how long buffered audio continues at the listener’s device.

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

## Project notes

An independent prototype by [Umair Moinuddin](https://github.com/umairmoinuddin) using synthetic data. [Implementation background](ORIGIN.md)
