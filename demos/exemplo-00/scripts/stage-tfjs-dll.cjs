const fs = require('fs');
const path = require('path');

if (process.platform !== 'win32') {
  process.exit(0);
}

const tfjsNodeRoot = path.dirname(
    require.resolve('@tensorflow/tfjs-node/package.json'));
const binary = require('@mapbox/node-pre-gyp');
const bindingPath = binary.find(path.join(tfjsNodeRoot, 'package.json'));
const bindingDir = path.dirname(bindingPath);
const dllName = 'tensorflow.dll';
const dest = path.join(bindingDir, dllName);

if (fs.existsSync(dest)) {
  process.exit(0);
}

const candidates = [path.join(tfjsNodeRoot, 'deps', 'lib', dllName)];
const libDir = path.join(tfjsNodeRoot, 'lib');
if (fs.existsSync(libDir)) {
  for (const entry of fs.readdirSync(libDir)) {
    candidates.push(path.join(libDir, entry, dllName));
  }
}

const source = candidates.find((candidate) => fs.existsSync(candidate));
if (!source) {
  console.error(
      'tensorflow.dll was not found next to tfjs_binding.node or in deps/lib.');
  process.exit(1);
}

fs.mkdirSync(bindingDir, {recursive: true});
fs.copyFileSync(source, dest);
console.log(
    `Staged ${dllName} beside ${path.relative(tfjsNodeRoot, bindingPath)}`);
