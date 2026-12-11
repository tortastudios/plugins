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

Other agents, each checked by installing it signed out, unless the row says otherwise:

| Agent | Install |
| --- | --- |
| Codex app | Open Plugins, choose Add marketplace, and enter `tortastudios/plugins` with Git ref `main`. Not checked. |
| GitHub Copilot CLI | `copilot plugin marketplace add tortastudios/plugins`, then `copilot plugin install sentry-instrumentation@tortastudios` |
| Factory Droid | `droid plugin marketplace add https://github.com/tortastudios/plugins`, then `droid plugin install sentry-instrumentation@plugins` |
| Grok Build terminal | `grok plugin marketplace add tortastudios/plugins`, then `grok plugin install sentry-instrumentation --trust` |
| Qwen Code | `qwen extensions install tortastudios/plugins:sentry-instrumentation` |
| oh-my-pi | `omp plugin marketplace add tortastudios/plugins`, then `omp plugin install sentry-instrumentation@tortastudios` |
| Antigravity | `agy plugin install https://github.com/tortastudios/plugins/tree/main/plugins/sentry-instrumentation` |
| OpenCode | `opencode plugin add 'github:tortastudios/plugins#main::path:plugins/sentry-instrumentation'` |
| Cline CLI | `git clone https://github.com/tortastudios/plugins`, then `cline plugin install ./plugins/sentry-instrumentation` |
| pi | `pi install git:github.com/tortastudios/plugins`, which installs every Torta Studios plugin with no pi package of its own |
| Kimi Code | In Kimi, `/plugins marketplace https://raw.githubusercontent.com/tortastudios/plugins/main/.kimi-plugin/marketplace.json`, then install it from `/plugins`. Not checked yet: Kimi installs plugins only in its interactive interface. |
| Devin | `devin plugins install 'tortastudios/plugins#plugins/sentry-instrumentation'`. Not checked: Devin manages plugins only when you're signed in. |
| Grok Build desktop app (formerly Cursor), and Grok Bot | Signed in, `agent plugin marketplace add https://github.com/tortastudios/plugins`, or a Teams or Enterprise admin imports the repository under Plugins & MCPs. Not checked: it needs a Grok Build account. |
| GitHub Copilot in VS Code | Run Chat: Install Plugin from Source, and enter `tortastudios/plugins`. Not checked. |
| Cline in VS Code or JetBrains | To use it, copy its skills folders into ~/.cline/skills/. Not checked. |

## What to ask

- "Instrument this service with Sentry metrics."
- "Review my Sentry metric names and tags."
- "Add tracing to this AI agent's conversations."

It reads and writes only your code. It sends nothing anywhere.

License: [MIT](LICENSE)
