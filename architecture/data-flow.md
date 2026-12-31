# Offline event flow

The browser demo and the replay module share the same state machine. Replay gives the machine a clock and a stream of fictional events. Both paths run locally.

```mermaid
flowchart LR
  subgraph Inputs
    F[Session fixture] --> R[Event replay]
    B[Browser controls]
  end
  R -->|grams| S[Level simulator]
  S -->|percentage| R
  R -->|event and time| M[Refill state machine]
  B --> M
  M --> V[Browser view]
  M --> T[Phase transitions]
  T --> A[Session counts]
```

## State and responsibility

| Component | Input | Output |
| --- | --- | --- |
| `api-examples/session.schema.json` | Relative event times and typed payloads | Contract for a fictional session |
| `iot/simulator.js` | Remaining and nominal gas mass in grams | Whole percentage |
| `automation/replay.js` | Ordered events | Phase changes and final custody summary |
| `demo/refill.js` | State, action, value and time | Next state |
| `research/outcomes.js` | Sessions | Aggregate stage counts |

## Boundaries

The session format excludes names, phone numbers, addresses, positions, device identifiers and credentials. Events never leave the process. The public model has no access to suppliers, live sensors, payment accounts or dispatch infrastructure.

The replay records a station response, customer consent, an order and a return as separate events. That separation lets the same trace answer two different questions. Did the customer choose to order? Did the station receive the exchanged cylinder?
