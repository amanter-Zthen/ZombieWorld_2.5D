/* Offline navigation check for the authoring manuals in a full checkout.
   Run with Node 24: node tools/research-paths.cjs [--json]
   The walker includes new Markdown files under Arena/content/references. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const posix = path.posix;
const manuals = ['AGENTS.md', 'README.md', 'CONTRIBUTING.md', 'THIRD_PARTY.md'];
const trees = ['Arena', 'Kinetics', 'Coordination', 'Tech', 'tools'];
const markdown = /\.md(?:own|x)?$|\.markdown$/i;

// GitHub renders a heading's visible text, keeps dashes and underscores, and
// assigns distinct suffixes even when an earlier heading already has a suffix.
function heading(text, slugs) {
  const base = text.trim()
    .replace(/!?\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])/g, '$1')
    .replace(/<[^>]*>|&(?:amp|lt|gt|quot|apos);/gi, '')
    .replace(/(^|\s)_{1,2}(.+?)_{1,2}(?=\s|$)/g, '$1$2')
    .toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-');
  let slug = base;
  for (let n = 1; slugs.has(slug); n++) slug = base + '-' + n;
  slugs.add(slug);
}

// A destination can contain balanced parentheses or use <...> for spaces.
// Read only the URL so a title cannot become part of the path.
function destination(source) {
  const s = source.trimStart();
  if (s.startsWith('<')) return s.match(/^<([^>]*)>/)?.[1];
  let depth = 0, i = 0;
  for (; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '(') depth++;
    if (s[i] === ')' && depth-- === 0) break;
    if (/\s/.test(s[i])) break;
  }
  return s.slice(0, i);
}

// Parse the navigation syntax used in these manuals. Keep original line
// numbers while skipping examples, including both Markdown fence styles.
function parse(file, source) {
  const slugs = new Set(), ids = new Set(), links = [];
  const definitions = new Set(), references = [];
  const label = value => value.trim().replace(/\s+/g, ' ').toLowerCase();
  let fence, previous = '';
  const lines = source.replace(/^\uFEFF/, '').replace(/<!--[\s\S]*?-->/g, s => s.replace(/[^\n]/g, ''))
    .split(/\r?\n/);
  for (const [index, raw] of lines.entries()) {
    const line = raw.replace(/^(?: {0,3}> ?)+/, '');
    if (fence) {
      if (fence.test(line)) fence = null;
      continue;
    }
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (marker) {
      fence = new RegExp('^ {0,3}' + marker[0] + '{' + marker.length + ',}\\s*$');
      previous = '';
      continue;
    }
    if (/^(?: {4}|\t)/.test(line)) { previous = ''; continue; }
    const title = line.match(/^ {0,3}#{1,6}\s+(.+)/);
    const underline = previous && /^ {0,3}(?:=+|-+)\s*$/.test(line);
    if (title) heading(title[1].replace(/\s+#+\s*$/, ''), slugs);
    if (underline) heading(previous, slugs);
    previous = title || underline ? '' : line.trim();

    // Only the private checkout adds this paragraph to the public manual.
    if (file === 'AGENTS.md' && line.startsWith('**Local owner upload.**')) continue;
    const body = line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g, 'CODE');
    const add = target => { if (target) links.push({file, line: index + 1, target}); };
    for (const tag of body.matchAll(/<[a-z][^>]*>/gi)) {
      const id = tag[0].match(/\s(?:id|name)=["']([^"']+)["']/i)?.[1];
      if (id) ids.add(id);
      add(tag[0].match(/\s(?:href|src)=["']([^"']+)["']/i)?.[1]);
    }
    const definition = body.match(/^ {0,3}\[([^\]]+)\]:\s*(.*)$/);
    if (definition) {
      definitions.add(label(definition[1]));
      add(destination(definition[2] || lines[index + 1] || ''));
    }
    for (const ref of body.matchAll(/(?<!\\)\[([^\]]*)\]\[([^\]]*)\]/g)) {
      references.push({file, line: index + 1, target: ref[2] || ref[1]});
    }
    for (const link of body.matchAll(/(?<!\\)\[[^\]]*\]\(/g)) {
      add(destination(body.slice(link.index + link[0].length)));
    }
  }
  for (const ref of references) {
    if (!definitions.has(label(ref.target))) links.push({...ref, reason: 'undefined Markdown link label'});
  }
  return {links, anchors: new Set([...slugs, ...ids])};
}

function audit(root = path.resolve(__dirname, '..')) {
  const directories = new Map(), parsed = new Map(), issues = [];
  const result = {documents: 0, local: 0, fragments: 0, external: 0, issues};
  function entries(dir) {
    if (!directories.has(dir)) {
      const list = fs.readdirSync(path.join(root, dir), {withFileTypes: true});
      directories.set(dir, new Map(list.map(item => [item.name, item])));
    }
    return directories.get(dir);
  }
  function document(file) {
    if (!parsed.has(file)) parsed.set(file, parse(file, fs.readFileSync(path.join(root, file), 'utf8')));
    return parsed.get(file);
  }
  function* walk(dir) {
    for (const [name, entry] of entries(dir)) {
      if (name.startsWith('.') || ['vendor', 'node_modules', 'Local'].includes(name)) continue;
      const file = posix.join(dir, name);
      if (entry.isDirectory()) yield* walk(file);
      else if (entry.isFile() && markdown.test(name)) yield file;
    }
  }
  // Match every path component against the directory listing. This catches
  // spelling changes even on case-insensitive Windows filesystems.
  function locate(target, fail) {
    let dir = '';
    const parts = target.split('/').filter(p => p && p !== '.');
    for (const [index, part] of parts.entries()) {
      if (part === '..') return fail('path leaves the project');
      const names = entries(dir);
      const entry = names.get(part);
      if (!entry) {
        const other = [...names.keys()].find(name => name.toLowerCase() === part.toLowerCase());
        return fail(other ? `wrong case in ${target}, use ${other} for ${part}` : 'missing ' + target);
      }
      dir = posix.join(dir, part);
      if (entry.isDirectory()) continue;
      if (!entry.isFile() || index + 1 !== parts.length || target.endsWith('/')) {
        return fail('expected a project directory at ' + dir);
      }
      return {file: dir};
    }
    return {dir};
  }
  function check(link) {
    const {target, file} = link;
    if (link.reason) { issues.push(link); return; }
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|\\\\)/i.test(target)) { result.external++; return; }
    result.local++;
    const fail = reason => { issues.push({...link, reason}); };
    const hash = target.indexOf('#');
    let pathname, fragment;
    try {
      pathname = decodeURIComponent((hash < 0 ? target : target.slice(0, hash)).split('?')[0]
        .replace(/\\([()])/g, '$1')).replaceAll('\\', '/');
      fragment = hash < 0 ? '' : decodeURIComponent(target.slice(hash + 1));
    } catch { return fail('invalid percent encoding'); }
    const resolved = !pathname ? file : pathname.startsWith('/') ?
      posix.normalize(pathname.slice(1)) : posix.join(posix.dirname(file), pathname);
    if (/^(?:WorkspaceData|WorldCube|Skills\/Local)(?:\/|$)/i.test(resolved)) {
      return fail('private target outside the public checkout');
    }
    const found = locate(resolved, fail);
    if (!found || !fragment) return;
    const page = found.file || posix.join(found.dir, 'README.md');
    if (!markdown.test(page)) return;
    if (!found.file && !locate(page, fail)) return;
    result.fragments++;
    const anchors = document(page).anchors;
    if (anchors.has(fragment)) return;
    const other = [...anchors].find(name => name.toLowerCase() === fragment.toLowerCase());
    fail(`missing #${fragment} in ${page}` + (other ? ', use #' + other : ''));
  }
  for (const name of [...manuals, ...trees]) {
    const item = entries('').get(name);
    if (manuals.includes(name) ? !item?.isFile() : !item?.isDirectory()) {
      issues.push({file: name, line: 1, target: name, reason: 'missing audit input, use a full checkout'});
      continue;
    }
    for (const file of item.isFile() ? [name] : walk(name)) {
      result.documents++;
      document(file).links.forEach(check);
    }
  }
  return result;
}

module.exports = {audit};
if (require.main === module) {
  const report = audit();
  if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    for (const {file, line, target, reason} of report.issues) console.error(`${file}:${line}  ${target}  ${reason}`);
    console.log(`Authoring navigation in ${report.documents} manuals: ${report.local} local links, ` +
      `${report.fragments} Markdown fragments, ${report.external} external addresses skipped, ${report.issues.length} issues.`);
  }
  if (report.issues.length) process.exitCode = 1;
}
