# Sentry Instrumentation

Rules and examples for instrumenting a system with Sentry metrics and tracing. It covers what to name a counter, gauge or duration; which attributes are group-by tags and which are debug context; how to count failures with a small, fixed list of error types; what instrumentation costs; and how to review it. The examples are in Python.

The skill comes from [tortastudios/sentry-instrumentation](https://github.com/tortastudios/sentry-instrumentation), and this folder follows its releases.

## Install

Claude Code:

```sh
claude plugin marketplace add tortastudios/plugins
claude plugin install sentry-instrumentation@tortastudios
```

Codex:

```sh
codex plugin marketplace add tortastudios/plugins
codex plugin add sentry-instrumentation@tortastudios
```

## What to ask

- "Instrument this service with Sentry metrics."
- "Review my Sentry metric names and tags."
- "Add tracing to this AI agent's conversations."

It reads and writes only your code. It sends nothing anywhere.

License: [MIT](LICENSE)
