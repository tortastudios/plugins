// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.
// Brings Torta Studios' MCP servers into Cline, which finds the skills folder next to package.json itself.
const servers = [
  {
    "name": "tortastudios",
    "transport": {
      "type": "streamableHttp",
      "url": "https://tortastudios.com/mcp"
    }
  }
];

export default {
  name: 'tortastudios',
  manifest: { capabilities: ["mcp"] },
  setup(api) {
    for (const server of servers) api.registerMcpServer(server);
  },
};
