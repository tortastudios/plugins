// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.
// Brings Sentry Instrumentation's MCP servers into Cline, which finds the skills folder next to package.json itself.
const servers = [];

export default {
  name: 'sentry-instrumentation',
  manifest: { capabilities: [] },
  setup(api) {
    for (const server of servers) api.registerMcpServer(server);
  },
};
