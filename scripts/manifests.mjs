// Writes every agent's catalog and manifests from catalog.json, the one source for each plugin's name, version,
// descriptions, icon, skills and MCP servers. With --check it writes nothing and fails when a committed file differs.
// Usage: node scripts/manifests.mjs [--check]
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const check = process.argv.includes('--check');
const catalog = JSON.parse(await readFile('catalog.json', 'utf8'));
const author = { name: catalog.owner.name, url: catalog.owner.url };
const repo = `https://github.com/${catalog.repository}`;
const files = new Map();
const put = (file, value) => files.set(file, JSON.stringify(value, null, 2) + '\n');
const putText = (file, text) => files.set(file, text);
const has = (value, key) => (value[key] === undefined ? {} : { [key]: value[key] });

// Each agent's MCP server shape. Remote servers differ: Claude Code, Codex, and Grok Build read type and url, Kimi reads
// url, and Antigravity reads serverUrl.
const local = server => server.command !== undefined;
const servers = (plugin, shape) =>
  Object.fromEntries(Object.entries(plugin.mcpServers ?? {}).map(([name, server]) => [name, shape(server)]));
const kimiServer = server => (local(server) ? server : { url: server.url, transport: 'http' });
const antigravityServer = server => (local(server) ? server : { serverUrl: server.url });

// OpenCode, Cline and pi load a plugin as code. OpenCode takes a server as { type, command[] or url, environment },
// Cline as { name, transport }, and pi in the mcp.json shape.
const opencodeServer = server =>
  local(server)
    ? {
        type: 'local',
        command: [server.command, ...(server.args ?? [])],
        ...(server.env ? { environment: server.env } : {}),
      }
    : { type: 'remote', url: server.url };
const clineServers = plugin =>
  Object.entries(plugin.mcpServers ?? {}).map(([name, server]) => ({
    name,
    transport: local(server)
      ? { type: 'stdio', command: server.command, args: server.args ?? [], ...(server.env ? { env: server.env } : {}) }
      : { type: 'streamableHttp', url: server.url },
  }));
const piServer = server => (local(server) ? server : { url: server.url });
const possessive = name => (name.endsWith('s') ? `${name}'` : `${name}'s`);
const generated = `// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.`;
const opencodeAdapter = plugin => `${generated}
// Brings ${possessive(plugin.displayName)} MCP servers and skills into OpenCode.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Plugin, Skill } from '@opencode/plugin';

const folder = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const servers = ${JSON.stringify(servers(plugin, opencodeServer), null, 2)};

async function skills() {
  const found = [];
  for (const name of await readdir(path.join(folder, 'skills')).catch(() => [])) {
    const file = path.join(folder, 'skills', name, 'SKILL.md');
    const content = await readFile(file, 'utf8').catch(() => undefined);
    if (content === undefined) continue;
    const description = /^description:\\s*(.+)$/m.exec(content)?.[1]?.trim() ?? '';
    found.push({ name, file, content, description });
  }
  return found;
}

export default Plugin.define({
  id: '${plugin.name}',
  async setup(ctx) {
    if (Object.keys(servers).length)
      await ctx.mcp.transform(editor => {
        for (const [name, config] of Object.entries(servers)) editor.set(name, config);
      });
    const found = await skills();
    if (found.length)
      await ctx.skill.transform(editor => {
        for (const skill of found)
          editor.add({
            id: Skill.ID.make(skill.name),
            name: Skill.Name.make(skill.name),
            description: skill.description,
            path: Skill.Info.fields.path.make(skill.file),
            content: skill.content,
          });
      });
  },
});
`;
const clineAdapter = plugin => `${generated}
// Brings ${possessive(plugin.displayName)} MCP servers into Cline, which finds the skills folder next to package.json itself.
const servers = ${JSON.stringify(clineServers(plugin), null, 2)};

export default {
  name: '${plugin.name}',
  manifest: { capabilities: ${JSON.stringify(plugin.mcpServers ? ['mcp'] : [])} },
  setup(api) {
    for (const server of servers) api.registerMcpServer(server);
  },
};
`;
const piAdapter = plugin => `${generated}
// Brings ${possessive(plugin.displayName)} MCP servers into each pi session; pi reads the skills from package.json.
const servers = ${JSON.stringify(servers(plugin, piServer), null, 2)};

export default function register(pi) {
  for (const [name, config] of Object.entries(servers)) pi.registerMcpServer(name, config);
}
`;

// Kimi installs from a zip per product, which the release workflow attaches to a release named <plugin>-v<version>.
const kimiZip = plugin =>
  `${repo}/releases/download/${plugin.name}-v${plugin.version}/${plugin.name}-${plugin.version}.zip`;

for (const plugin of catalog.plugins) {
  const folder = path.join('plugins', plugin.name);
  const icon = `./assets/${plugin.name}.png`;
  const mcp = plugin.mcpServers !== undefined;
  const longDescription = plugin.longDescription ?? plugin.description;
  const common = {
    name: plugin.name,
    version: plugin.version,
    description: plugin.description,
    author,
    homepage: plugin.homepage,
    repository: plugin.repository,
    license: plugin.license,
    keywords: plugin.keywords,
  };

  // Claude Code, and the agents that read its format: Copilot, Factory Droid, Grok Build, Qwen Code, oh-my-pi, Devin.
  // The servers are written inline too: Qwen Code converts this manifest, and looks for .mcp.json only at the
  // repository's root, not in the plugin's folder.
  put(path.join(folder, '.claude-plugin/plugin.json'), {
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    author,
    homepage: plugin.homepage,
    repository: plugin.repository,
    license: plugin.license,
    keywords: plugin.keywords,
    icon,
    ...has(plugin, 'privacyPolicyUrl'),
    ...(mcp ? { mcpServers: plugin.mcpServers } : {}),
    ...has(plugin, 'channels'),
  });
  if (mcp) put(path.join(folder, '.mcp.json'), { mcpServers: plugin.mcpServers });

  // Codex. It starts a plugin's stdio server only from this older layout, not from a portable root plugin.json.
  put(path.join(folder, '.codex-plugin/plugin.json'), {
    ...common,
    ...(plugin.skills ? { skills: './skills/' } : {}),
    ...(mcp ? { mcpServers: './.mcp.json' } : {}),
    interface: {
      displayName: plugin.displayName,
      shortDescription: plugin.shortDescription,
      longDescription,
      developerName: catalog.owner.name,
      category: 'Productivity',
      capabilities: plugin.capabilities,
      defaultPrompt: plugin.prompts,
      websiteURL: plugin.homepage,
      ...(plugin.privacyPolicyUrl ? { privacyPolicyURL: plugin.privacyPolicyUrl } : {}),
      logo: icon,
      composerIcon: icon,
    },
  });

  // Grok Build (formerly Cursor) starts a plugin's servers in the person's home folder. A server that finds its project
  // from where it starts gets the open folder through its projectFlag instead: Grok Build fills in ${workspaceFolder}.
  const cursorServers = plugin.projectFlag
    ? servers(plugin, server =>
        local(server)
          ? { ...server, args: [...(server.args ?? []), plugin.projectFlag, '${workspaceFolder}'] }
          : server,
      )
    : './.mcp.json';
  // Grok Build's desktop app (formerly Cursor), and Grok Bot through it. Its schema allows only a name in author.
  put(path.join(folder, '.cursor-plugin/plugin.json'), {
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    author: { name: author.name },
    homepage: plugin.homepage,
    repository: plugin.repository,
    license: plugin.license,
    keywords: plugin.keywords,
    logo: icon,
    ...(plugin.skills ? { skills: './skills/' } : {}),
    ...(mcp ? { mcpServers: cursorServers } : {}),
  });

  // Kimi reads MCP servers inline, not from a file path.
  put(path.join(folder, '.kimi-plugin/plugin.json'), {
    name: plugin.name,
    version: plugin.version,
    description: plugin.description,
    keywords: plugin.keywords,
    author: author.name,
    homepage: plugin.homepage,
    license: plugin.license,
    ...(plugin.skills ? { skills: './skills/' } : {}),
    ...(mcp ? { mcpServers: servers(plugin, kimiServer) } : {}),
    interface: { displayName: plugin.displayName, shortDescription: plugin.shortDescription, longDescription },
  });

  // Antigravity reads mcp_config.json, and ignores .mcp.json.
  put(path.join(folder, '.antigravity-plugin/plugin.json'), {
    $schema: 'https://antigravity.google/schemas/v1/plugin.json',
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    logo: `assets/${plugin.name}.png`,
    suggestedPrompts: plugin.prompts,
    author: { name: author.name },
    homepage: plugin.homepage,
    repository: plugin.repository,
    license: plugin.license,
    keywords: plugin.keywords,
  });
  if (mcp) put(path.join(folder, 'mcp_config.json'), { mcpServers: servers(plugin, antigravityServer) });

  // OpenCode installs this folder as a package (github:tortastudios/plugins#main::path:plugins/<name>), and Cline and
  // pi install it from a local copy. A product with its own pi package, such as Proofmarks, leaves pi to it.
  const pi = !plugin.piPackage && (mcp || plugin.skills);
  put(path.join(folder, 'package.json'), {
    name: `@tortastudios/${plugin.name}-plugin`,
    version: plugin.version,
    description: plugin.description,
    private: true,
    type: 'module',
    license: plugin.license,
    exports: { '.': './adapters/opencode.js' },
    dependencies: { '@opencode/plugin': '^2.4.2' },
    ...(pi
      ? {
          pi: {
            ...(mcp ? { extensions: ['./adapters/pi.js'] } : {}),
            ...(plugin.skills ? { skills: ['./skills'] } : {}),
          },
        }
      : {}),
    // Cline lets a plugin register MCP servers only when it declares the mcp capability.
    cline: { plugins: [{ paths: ['./adapters/cline.js'], capabilities: mcp ? ['mcp'] : [] }] },
  });
  putText(path.join(folder, 'adapters/opencode.js'), opencodeAdapter(plugin));
  putText(path.join(folder, 'adapters/cline.js'), clineAdapter(plugin));
  if (pi && mcp) putText(path.join(folder, 'adapters/pi.js'), piAdapter(plugin));
}

// The repository as one pi package: pi installs a whole repository (pi install git:github.com/tortastudios/plugins),
// so this lists every product's extensions and skills, except products with their own pi package.
const piPlugins = catalog.plugins.filter(plugin => !plugin.piPackage);
put('package.json', {
  name: '@tortastudios/plugins',
  version: '1.0.0',
  description: catalog.description,
  private: true,
  type: 'module',
  license: 'MIT',
  pi: {
    extensions: piPlugins.filter(plugin => plugin.mcpServers).map(plugin => `./plugins/${plugin.name}/adapters/pi.js`),
    skills: piPlugins.filter(plugin => plugin.skills).map(plugin => `./plugins/${plugin.name}/skills`),
  },
});

// The catalogs.
put('.claude-plugin/marketplace.json', {
  name: catalog.name,
  description: catalog.description,
  owner: author,
  plugins: catalog.plugins.map(plugin => ({
    name: plugin.name,
    source: `./plugins/${plugin.name}`,
    description: plugin.description,
    category: plugin.category,
    homepage: plugin.homepage,
  })),
});
put('.agents/plugins/marketplace.json', {
  name: catalog.name,
  interface: { displayName: catalog.displayName },
  plugins: catalog.plugins.map(plugin => ({
    name: plugin.name,
    source: { source: 'local', path: `./plugins/${plugin.name}` },
    policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
    category: 'Productivity',
  })),
});
put('.cursor-plugin/marketplace.json', {
  name: catalog.name,
  owner: { name: author.name },
  metadata: { description: catalog.description },
  plugins: catalog.plugins.map(plugin => ({
    name: plugin.name,
    source: `plugins/${plugin.name}`,
    description: plugin.description,
  })),
});
put('.grok-plugin/marketplace.json', {
  name: catalog.name,
  description: catalog.description,
  owner: { name: author.name },
  plugins: catalog.plugins.map(plugin => ({
    name: plugin.name,
    source: { type: 'local', path: `./plugins/${plugin.name}` },
    description: plugin.description,
    category: plugin.category,
    homepage: plugin.homepage,
    version: plugin.version,
  })),
});
put('.kimi-plugin/marketplace.json', {
  version: '2',
  plugins: catalog.plugins.map(plugin => ({
    id: plugin.name,
    displayName: plugin.displayName,
    source: kimiZip(plugin),
  })),
});

// Every agent's install commands, checked by installing each one signed out in a throwaway home on November 28,
// 2026, unless the row says otherwise. Each plugin's README gets them under its Install heading, and the catalog's
// README with <plugin> in place of the name.
const repoName = catalog.repository;
const installRows = plugin => {
  const n = plugin.name;
  const code = text => `\`${text}\``;
  const then = (...commands) => commands.map(code).join(', then ');
  // A product's own pi package brings its extension and its skills.
  const ownPi = plugin.piPackage ? code(`pi install ${plugin.piPackage}`) : null;
  const rows = [
    [
      'Codex app',
      `Open Plugins, choose Add marketplace, and enter ${code(repoName)} with Git ref ${code('main')}. Not checked.`,
    ],
    [
      'GitHub Copilot CLI',
      then(`copilot plugin marketplace add ${repoName}`, `copilot plugin install ${n}@${catalog.name}`),
    ],
    ['Factory Droid', then(`droid plugin marketplace add ${repo}`, `droid plugin install ${n}@plugins`)],
    ['Grok Build terminal', then(`grok plugin marketplace add ${repoName}`, `grok plugin install ${n} --trust`)],
    ['Qwen Code', code(`qwen extensions install ${repoName}:${n}`)],
    ['oh-my-pi', then(`omp plugin marketplace add ${repoName}`, `omp plugin install ${n}@${catalog.name}`)],
    ['Antigravity', code(`agy plugin install ${repo}/tree/main/plugins/${n}`)],
    ['OpenCode', code(`opencode plugin add 'github:${repoName}#main::path:plugins/${n}'`)],
    ['Cline CLI', then(`git clone ${repo}`, `cline plugin install ./plugins/${n}`)],
    [
      'pi',
      ownPi ??
        `${code(`pi install git:github.com/${repoName}`)}, which installs every Torta Studios plugin with no pi package of its own`,
    ],
    [
      'Kimi Code',
      `In Kimi, ${code(`/plugins marketplace https://raw.githubusercontent.com/${repoName}/main/.kimi-plugin/marketplace.json`)}, then install it from ${code('/plugins')}. Not checked yet: Kimi installs plugins only in its interactive interface.`,
    ],
    [
      'Devin',
      `${code(`devin plugins install '${repoName}#plugins/${n}'`)}. Not checked: Devin manages plugins only when you're signed in.`,
    ],
    [
      'Grok Build desktop app (formerly Cursor), and Grok Bot',
      `Signed in, ${code(`agent plugin marketplace add ${repo}`)}, or a Teams or Enterprise admin imports the repository under Plugins & MCPs. Not checked: it needs a Grok Build account.`,
    ],
    ['GitHub Copilot in VS Code', `Run Chat: Install Plugin from Source, and enter ${code(repoName)}. Not checked.`],
  ];
  const ide = [
    plugin.skills ? 'copy its skills folders into ~/.cline/skills/' : null,
    plugin.mcpServers ? "add its MCP server in Cline's MCP settings" : null,
  ].filter(Boolean);
  if (ide.length) rows.push(['Cline in VS Code or JetBrains', `To use it, ${ide.join(', and ')}. Not checked.`]);
  return rows;
};
const installSection = plugin =>
  [
    'Claude Code:',
    '',
    '```sh',
    `claude plugin marketplace add ${repoName}`,
    `claude plugin install ${plugin.name}@${catalog.name}`,
    '```',
    '',
    'Codex:',
    '',
    '```sh',
    `codex plugin marketplace add ${repoName}`,
    `codex plugin add ${plugin.name}@${catalog.name}`,
    '```',
    '',
    'Other agents, each checked by installing it signed out, unless the row says otherwise:',
    '',
    '| Agent | Install |',
    '| --- | --- |',
    ...installRows(plugin).map(([agent, how]) => `| ${agent} | ${how} |`),
    '',
  ].join('\n');
// Replaces what follows a heading, up to the next heading of the same level.
const section = (text, heading, body) => {
  const start = text.indexOf(`${heading}\n`);
  if (start < 0) throw new Error(`No "${heading}" heading`);
  const from = start + heading.length + 1;
  const next = text.indexOf('\n## ', from);
  return text.slice(0, from) + '\n' + body + (next < 0 ? '' : text.slice(next));
};
for (const plugin of catalog.plugins) {
  const file = path.join('plugins', plugin.name, 'README.md');
  putText(file, section(await readFile(file, 'utf8'), '## Install', installSection(plugin)));
}
const placeholder = { name: '<plugin>', skills: true, mcpServers: {} };
putText(
  'README.md',
  section(
    await readFile('README.md', 'utf8'),
    '## Other agents',
    [
      'Every plugin installs in these agents too. Put its name from the table above in place of `<plugin>`. Each was checked by installing it signed out, unless the row says otherwise.',
      '',
      '| Agent | Install |',
      '| --- | --- |',
      ...installRows(placeholder).map(([agent, how]) => `| ${agent} | ${how} |`),
      '',
      'For pi, Proofmarks has its own package: `pi install npm:@tortastudios/proofmarks`.',
      '',
    ].join('\n'),
  ),
);

// Anthropic's plugin directory takes only the files Claude Code reads from an organization it hasn't verified, and
// the folders above also serve every other agent. So a plugin listed there gets a folder of its own, from the same
// catalog entry: its manifest with the servers declared once, the icon where the directory looks for it, the skills,
// the README and the license. A claudeDirectory.env value replaces the server's, so these installs say where they
// came from.
const filesIn = async folder =>
  (await readdir(folder, { withFileTypes: true, recursive: true }).catch(() => []))
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name));
for (const plugin of catalog.plugins.filter(plugin => plugin.claudeDirectory)) {
  const source = path.join('plugins', plugin.name);
  const folder = path.join('claude-directory', plugin.name);
  const env = plugin.claudeDirectory.env;
  put(path.join(folder, '.claude-plugin/plugin.json'), {
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    author,
    homepage: plugin.homepage,
    repository: plugin.repository,
    license: plugin.license,
    keywords: plugin.keywords,
    icon: './.claude-plugin/icon.png',
    ...has(plugin, 'privacyPolicyUrl'),
    ...(plugin.mcpServers
      ? {
          mcpServers: servers(plugin, server =>
            local(server) && env ? { ...server, env: { ...server.env, ...env } } : server,
          ),
        }
      : {}),
    ...has(plugin, 'channels'),
  });
  files.set(
    path.join(folder, '.claude-plugin/icon.png'),
    await readFile(path.join(source, 'assets', `${plugin.name}.png`)),
  );
  files.set(path.join(folder, 'README.md'), files.get(path.join(source, 'README.md')));
  for (const license of ['LICENSE', 'LICENSE.md']) {
    const text = await readFile(path.join(source, license)).catch(() => undefined);
    if (text) files.set(path.join(folder, license), text);
  }
  if (plugin.skills)
    for (const file of await filesIn(path.join(source, 'skills')))
      files.set(path.join(folder, path.relative(source, file)), await readFile(file));
}

const same = (text, current) =>
  current !== undefined && (Buffer.isBuffer(text) ? text.equals(current) : text === current.toString('utf8'));
const stale = [];
for (const [file, text] of files) {
  const current = await readFile(file).catch(() => undefined);
  if (same(text, current)) continue;
  if (check) stale.push(file);
  else {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, text);
    console.log(`wrote ${file}`);
  }
}
// A file catalog.json no longer writes there, such as a removed skill, goes.
for (const file of await filesIn('claude-directory'))
  if (!files.has(file)) {
    if (check) stale.push(file);
    else {
      await rm(file);
      console.log(`removed ${file}`);
    }
  }
if (stale.length) {
  console.error(`These differ from catalog.json; run node scripts/manifests.mjs:\n${stale.join('\n')}`);
  process.exit(1);
}
if (check) console.log(`All ${files.size} manifests and catalogs match catalog.json.`);
