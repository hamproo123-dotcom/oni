const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'src/App.tsx');
const replacementPath = path.join(process.cwd(), 'tmp/popover_content.txt');

const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
const replacement = fs.readFileSync(replacementPath, 'utf-8');

// Line 8266 is index 8265
// Line 8338 is index 8337
const startLine = 8265;
const endLine = 8337;

const before = lines.slice(0, startLine);
const after = lines.slice(endLine + 1);

const newContent = [...before, replacement, ...after].join('\n');
fs.writeFileSync(filePath, newContent);
console.log('File updated successfully');
