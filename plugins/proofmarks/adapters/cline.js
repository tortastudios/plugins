// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.
// Brings Proofmarks' MCP servers into Cline, which finds the skills folder next to package.json itself.
const servers = [
  {
    "name": "proofmarks",
    "transport": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@tortastudios/proofmarks@0.1.4",
        "mcp"
      ],
      "env": {
        "PROOFMARKS_VIA": "torta-plugins"
      }
    }
  }
];

export default {
  name: 'proofmarks',
  manifest: { capabilities: ["mcp"] },
  setup(api) {
    for (const server of servers) api.registerMcpServer(server);
  },
};
