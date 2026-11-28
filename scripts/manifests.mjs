// Writes every agent's catalog and manifests from catalog.json, the one source for each plugin's name, version,
// descriptions, icon, skills and MCP servers. With --check it writes nothing and fails when a committed file differs.
// Usage: node scripts/manifests.mjs [--check]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const check = process.argv.includes('--check');
const catalog = JSON.parse(await readFile('catalog.json', 'utf8'));
const author = { name: catalog.owner.name, url: catalog.owner.url };
const repo = `https://github.com/${catalog.repository}`;
const files = new Map();
const put = (file, value) => files.set(file, JSON.stringify(value, null, 2) + '\n');
const has = (value, key) => (value[key] === undefined ? {} : { [key]: value[key] });

// Each agent's MCP server shape. Remote servers differ: Claude Code, Codex and Cursor read type and url, Kimi reads
// url, and Antigravity reads serverUrl.
const local = server => server.command !== undefined;
const servers = (plugin, shape) =>
  Object.fromEntries(Object.entries(plugin.mcpServers ?? {}).map(([name, server]) => [name, shape(server)]));
const kimiServer = server => (local(server) ? server : { url: server.url, transport: 'http' });
const antigravityServer = server => (local(server) ? server : { serverUrl: server.url });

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

  // Cursor, and Grok Bot through Cursor. Its schema allows only a name in author.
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
    ...(mcp ? { mcpServers: './.mcp.json' } : {}),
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
}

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

const stale = [];
for (const [file, text] of files) {
  const current = await readFile(file, 'utf8').catch(() => undefined);
  if (current === text) continue;
  if (check) stale.push(file);
  else {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, text);
    console.log(`wrote ${file}`);
  }
}
if (stale.length) {
  console.error(`These differ from catalog.json; run node scripts/manifests.mjs:\n${stale.join('\n')}`);
  process.exit(1);
}
if (check) console.log(`All ${files.size} manifests and catalogs match catalog.json.`);
