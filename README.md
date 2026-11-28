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
