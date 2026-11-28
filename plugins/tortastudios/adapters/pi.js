// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.
// Brings Torta Studios' MCP servers into each pi session; pi reads the skills from package.json.
const servers = {
  "tortastudios": {
    "url": "https://tortastudios.com/mcp"
  }
};

export default function register(pi) {
  for (const [name, config] of Object.entries(servers)) pi.registerMcpServer(name, config);
}
