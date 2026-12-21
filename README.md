# Torta Studios plugins

Torta Studios' tools for Claude Code and Codex, in one catalog. Add it once, then install any of them.

## Add the catalog

Claude Code:

```sh
claude plugin marketplace add tortastudios/plugins
```

Codex:

```sh
codex plugin marketplace add tortastudios/plugins
```

## Plugins

| Plugin | What it does | Install in Claude Code | Install in Codex |
| --- | --- | --- | --- |
| [Proofmarks](plugins/proofmarks) | Marks what reads like AI slop on your page, says why, and rewrites it with the agent you already use. | `claude plugin install proofmarks@tortastudios` | `codex plugin add proofmarks@tortastudios` |
| [Torta Studios](plugins/tortastudios) | Our essays, field guides and Proofing Room newsletter: search and read them, get a field guide, subscribe, or book a call. | `claude plugin install tortastudios@tortastudios` | `codex plugin add tortastudios@tortastudios` |
| [Sentry Instrumentation](plugins/sentry-instrumentation) | Rules and examples for Sentry metrics and tracing: names, tags, failure counts and cost. | `claude plugin install sentry-instrumentation@tortastudios` | `codex plugin add sentry-instrumentation@tortastudios` |

Each plugin is a thin folder: its manifests, its MCP server config, its skills and an icon. The code lives in each product's own repository, and each folder carries that product's license.

`claude-directory` holds the folders submitted to Anthropic's plugin directory. They have only what Claude Code reads, written from the same catalog entry, so install from `plugins` instead.

## Other agents

Every plugin installs in these agents too. Put its name from the table above in place of `<plugin>`. Each was checked by installing it signed out, unless the row says otherwise.

| Agent | Install |
| --- | --- |
| Codex app | Open Plugins, choose Add marketplace, and enter `tortastudios/plugins` with Git ref `main`. Not checked. |
| GitHub Copilot CLI | `copilot plugin marketplace add tortastudios/plugins`, then `copilot plugin install <plugin>@tortastudios` |
| Factory Droid | `droid plugin marketplace add https://github.com/tortastudios/plugins`, then `droid plugin install <plugin>@plugins` |
| Grok Build terminal | `grok plugin marketplace add tortastudios/plugins`, then `grok plugin install <plugin> --trust` |
| Qwen Code | `qwen extensions install tortastudios/plugins:<plugin>` |
| oh-my-pi | `omp plugin marketplace add tortastudios/plugins`, then `omp plugin install <plugin>@tortastudios` |
| Antigravity | `agy plugin install https://github.com/tortastudios/plugins/tree/main/plugins/<plugin>` |
| OpenCode | `opencode plugin add 'github:tortastudios/plugins#main::path:plugins/<plugin>'` |
| Cline CLI | `git clone https://github.com/tortastudios/plugins`, then `cline plugin install ./plugins/<plugin>` |
| pi | `pi install git:github.com/tortastudios/plugins`, which installs every Torta Studios plugin with no pi package of its own |
| Kimi Code | In Kimi, `/plugins marketplace https://raw.githubusercontent.com/tortastudios/plugins/main/.kimi-plugin/marketplace.json`, then install it from `/plugins`. Not checked yet: Kimi installs plugins only in its interactive interface. |
| Devin | `devin plugins install 'tortastudios/plugins#plugins/<plugin>'`. Not checked: Devin manages plugins only when you're signed in. |
| Grok Build desktop app (formerly Cursor), and Grok Bot | Signed in, `agent plugin marketplace add https://github.com/tortastudios/plugins`, or a Teams or Enterprise admin imports the repository under Plugins & MCPs. Not checked: it needs a Grok Build account. |
| GitHub Copilot in VS Code | Run Chat: Install Plugin from Source, and enter `tortastudios/plugins`. Not checked. |
| Cline in VS Code or JetBrains | To use it, copy its skills folders into ~/.cline/skills/, and add its MCP server in Cline's MCP settings. Not checked. |

For pi, Proofmarks has its own package: `pi install npm:@tortastudios/proofmarks`.
