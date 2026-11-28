# Proofmarks

Proofmarks marks what reads like AI slop on your page, says why, and rewrites it with the agent you already use. It runs on your machine, next to your site's development server, and shows proofreading marks on the real page. Accept writes a rewrite straight into your source file, and Undo puts it back.

This plugin connects Claude Code or Codex to Proofmarks and adds two skills: one sets Proofmarks up on your site, and one proofs a page for you.

## Install

Claude Code:

```sh
claude plugin marketplace add tortastudios/plugins
claude plugin install proofmarks@tortastudios
```

Codex:

```sh
codex plugin marketplace add tortastudios/plugins
codex plugin add proofmarks@tortastudios
```

Other agents, each checked by installing it signed out, unless the row says otherwise:

| Agent | Install |
| --- | --- |
| Codex app | Open Plugins, choose Add marketplace, and enter `tortastudios/plugins` with Git ref `main`. Not checked. |
| GitHub Copilot CLI | `copilot plugin marketplace add tortastudios/plugins`, then `copilot plugin install proofmarks@tortastudios` |
| Factory Droid | `droid plugin marketplace add https://github.com/tortastudios/plugins`, then `droid plugin install proofmarks@plugins` |
| Grok Build | `grok plugin marketplace add tortastudios/plugins`, then `grok plugin install proofmarks --trust` |
| Qwen Code | `qwen extensions install tortastudios/plugins:proofmarks` |
| oh-my-pi | `omp plugin marketplace add tortastudios/plugins`, then `omp plugin install proofmarks@tortastudios` |
| Antigravity | `agy plugin install https://github.com/tortastudios/plugins/tree/main/plugins/proofmarks` |
| OpenCode | `opencode plugin add 'github:tortastudios/plugins#main::path:plugins/proofmarks'` |
| Cline CLI | `git clone https://github.com/tortastudios/plugins`, then `cline plugin install ./plugins/proofmarks` |
| pi | `pi install npm:@tortastudios/proofmarks`, then `npx skills add tortastudios/proofmarks --yes` |
| Kimi Code | In Kimi, `/plugins marketplace https://raw.githubusercontent.com/tortastudios/plugins/main/.kimi-plugin/marketplace.json`, then install it from `/plugins`. Not checked yet: Kimi installs plugins only in its interactive interface. |
| Devin | `devin plugins install 'tortastudios/plugins#plugins/proofmarks'`. Not checked: Devin manages plugins only when you're signed in. |
| Cursor and Grok Bot | Signed in, `agent plugin marketplace add https://github.com/tortastudios/plugins`, or a Teams or Enterprise admin imports the repository under Plugins & MCPs. Not checked: it needs a Cursor account. |
| GitHub Copilot in VS Code | Run Chat: Install Plugin from Source, and enter `tortastudios/plugins`. Not checked. |
| Cline in VS Code or JetBrains | To use it, copy its skills folders into ~/.cline/skills/, and add its MCP server in Cline's MCP settings. Not checked. |

## What to ask

- "Set up Proofmarks on this site."
- "Proof this page."
- "Watch Proofmarks." Your agent takes the rewrite requests you send from the page.

In Claude Code, requests can also arrive on their own, with no watch loop, through its channels research preview:

```sh
claude --dangerously-load-development-channels plugin:proofmarks@tortastudios
```

## Privacy

Reviews send the page's text to Torta's relay, which passes it to Jev, the decision model, and stores none of it. Usage counts are off until you turn them on. [TELEMETRY.md](https://github.com/tortastudios/proofmarks/blob/main/TELEMETRY.md) lists every request Proofmarks makes.

## More

- [proofmarks.dev](https://proofmarks.dev)
- [Source and documentation](https://github.com/tortastudios/proofmarks)
- License: [FSL-1.1-MIT](LICENSE.md)
