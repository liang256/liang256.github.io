/* global hexo */
'use strict';

// `npx hexo log` — create the next log post with an auto-incremented number.
// Scans source/_posts for files named log-NNNN.md, then creates
// source/_posts/YYYY/MM/log-<next>.md from scaffolds/log.md.

const fs = require('fs');
const path = require('path');

function findMaxLog(dir) {
  let max = 0;
  if (!fs.existsSync(dir)) return max;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      max = Math.max(max, findMaxLog(full));
    } else {
      const m = entry.name.match(/^log-(\d+)\.md$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
  }
  return max;
}

hexo.extend.console.register('log', 'Create the next log post (auto-numbered)', {
  usage: '[subtitle]',
  arguments: [
    { name: 'subtitle', desc: 'Optional subtitle, e.g. "Small Tools" → "Log 0004: Small Tools"' }
  ]
}, async function(args) {
  const postsDir = path.join(this.source_dir, '_posts');
  const num = String(findMaxLog(postsDir) + 1).padStart(4, '0');
  const subtitle = args._.join(' ').trim();

  const post = await this.post.create({
    layout: 'log',
    slug: `log-${num}`,
    title: subtitle ? `Log ${num}: ${subtitle}` : `Log ${num}`
  });

  this.log.info('Created: %s', path.relative(this.base_dir, post.path));
});
