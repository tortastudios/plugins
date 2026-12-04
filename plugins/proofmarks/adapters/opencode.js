// Written by scripts/manifests.mjs from catalog.json; edit catalog.json, not this file.
// Brings Proofmarks' MCP servers and skills into OpenCode.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Plugin, Skill } from '@opencode/plugin';

const folder = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const servers = {
  "proofmarks": {
    "type": "local",
    "command": [
      "npx",
      "-y",
      "@tortastudios/proofmarks@0.1.6",
      "mcp"
    ],
    "environment": {
      "PROOFMARKS_VIA": "torta-plugins"
    }
  }
};

async function skills() {
  const found = [];
  for (const name of await readdir(path.join(folder, 'skills')).catch(() => [])) {
    const file = path.join(folder, 'skills', name, 'SKILL.md');
    const content = await readFile(file, 'utf8').catch(() => undefined);
    if (content === undefined) continue;
    const description = /^description:\s*(.+)$/m.exec(content)?.[1]?.trim() ?? '';
    found.push({ name, file, content, description });
  }
  return found;
}

export default Plugin.define({
  id: 'proofmarks',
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
