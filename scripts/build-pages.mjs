import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist-pages');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

function copyTree(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store' || entry.name === '__pycache__') continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}

copyTree(path.join(root, 'notes'), output);

// GitHub Pages serves the site root, so make the notes directory index the homepage.
let frequencyPage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
frequencyPage = frequencyPage.replace('href="./notes/"', 'href="./"');
fs.writeFileSync(path.join(output, 'frequency.html'), frequencyPage);

// Keep the generated notes index and episode pages usable both in /notes locally
// and from the published site root.
let homePage = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
homePage = homePage.replaceAll('href="../index.html"', 'href="frequency.html"');
homePage = homePage.replaceAll('href="../台词.html"', 'href="台词.html"');
fs.writeFileSync(path.join(output, 'index.html'), homePage);
fs.copyFileSync(path.join(root, '台词.html'), path.join(output, '台词.html'));

const dataSource = path.join(root, 'scripts', 'data');
const dataOutput = path.join(output, 'scripts', 'data');
fs.mkdirSync(dataOutput, { recursive: true });
for (const entry of fs.readdirSync(dataSource, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.js')) {
    fs.copyFileSync(path.join(dataSource, entry.name), path.join(dataOutput, entry.name));
  }
}

console.log(`GitHub Pages files prepared at ${output}`);
