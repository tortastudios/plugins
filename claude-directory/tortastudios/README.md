# Torta Studios

Torta Studios' essays, field guides and the Proofing Room newsletter, in your agent. Ask it to search and read our essays and pages, send you a field guide, subscribe you to the Proofing Room, or find a time to book a call. It connects to Torta Studios' own MCP server at `https://tortastudios.com/mcp`, which needs no account or key.

## Install

Claude Code:

```sh
claude plugin marketplace add tortastudios/plugins
claude plugin install tortastudios@tortastudios
```

Codex:

```sh
codex plugin marketplace add tortastudios/plugins
codex plugin add tortastudios@tortastudios
```

Other agents, each checked by installing it signed out, unless the row says otherwise:

| Agent | Install |
| --- | --- |
| Codex app | Open Plugins, choose Add marketplace, and enter `tortastudios/plugins` with Git ref `main`. Not checked. |
| GitHub Copilot CLI | `copilot plugin marketplace add tortastudios/plugins`, then `copilot plugin install tortastudios@tortastudios` |
| Factory Droid | `droid plugin marketplace add https://github.com/tortastudios/plugins`, then `droid plugin install tortastudios@plugins` |
| Grok Build terminal | `grok plugin marketplace add tortastudios/plugins`, then `grok plugin install tortastudios --trust` |
| Qwen Code | `qwen extensions install tortastudios/plugins:tortastudios` |
| oh-my-pi | `omp plugin marketplace add tortastudios/plugins`, then `omp plugin install tortastudios@tortastudios` |
| Antigravity | `agy plugin install https://github.com/tortastudios/plugins/tree/main/plugins/tortastudios` |
| OpenCode | `opencode plugin add 'github:tortastudios/plugins#main::path:plugins/tortastudios'` |
| Cline CLI | `git clone https://github.com/tortastudios/plugins`, then `cline plugin install ./plugins/tortastudios` |
| pi | `pi install git:github.com/tortastudios/plugins`, which installs every Torta Studios plugin with no pi package of its own |
| Kimi Code | In Kimi, `/plugins marketplace https://raw.githubusercontent.com/tortastudios/plugins/main/.kimi-plugin/marketplace.json`, then install it from `/plugins`. Not checked yet: Kimi installs plugins only in its interactive interface. |
| Devin | `devin plugins install 'tortastudios/plugins#plugins/tortastudios'`. Not checked: Devin manages plugins only when you're signed in. |
| Grok Build desktop app (formerly Cursor), and Grok Bot | Signed in, `agent plugin marketplace add https://github.com/tortastudios/plugins`, or a Teams or Enterprise admin imports the repository under Plugins & MCPs. Not checked: it needs a Grok Build account. |
| GitHub Copilot in VS Code | Run Chat: Install Plugin from Source, and enter `tortastudios/plugins`. Not checked. |
| Cline in VS Code or JetBrains | To use it, add its MCP server in Cline's MCP settings. Not checked. |

## What to ask

- "Search Torta Studios' essays for retention."
- "Send me Torta Studios' field guide." It asks for your name and email address, and a confirmation email follows.
- "Subscribe me to the Proofing Room."
- "Book a call with Torta Studios."

## Privacy

Searching and reading send your question to tortastudios.com. A field guide or a subscription sends the name and email address you give, and is labeled as a signup made through an agent. Nothing is sent until you ask. See [Torta Studios' privacy policy](https://tortastudios.com/privacy).

License: [MIT](LICENSE)
