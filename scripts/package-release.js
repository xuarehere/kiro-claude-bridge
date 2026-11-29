// scripts/package-release.js - Build zero-dependency Source, Tarball & Portable ZIP packages + SHA256SUMS.txt
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const version = pkg.version || '4.1.0';

const INCLUDE_FILES = [
  'package.json',
  'README.md',
  'README.zh-CN.md',
  'AGENTS.md',
  'LICENSE',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  '.env.example',
  '.gitattributes',
  '.gitignore',
  'start-web.bat',
  'stop.bat',
  'restore.bat',
  'start.sh',
  'stop.sh',
];

const INCLUDE_DIRS = ['bin', 'src', 'scripts', 'docs', 'tests', '.kiro', 'kiro-power'];

function copyAppFiles(targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });

  for (const file of INCLUDE_FILES) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(targetDir, file));
    }
  }

  for (const dir of INCLUDE_DIRS) {
    const srcDir = path.join(ROOT, dir);
    if (fs.existsSync(srcDir)) {
      fs.cpSync(srcDir, path.join(targetDir, dir), {
        recursive: true,
        filter: (srcPath) => path.basename(srcPath) !== 'permissions.yaml',
      });
    }
  }

  // Copy default model-settings template if present (never copy user .backups or bridge-config overrides)
  const settingsSrc = path.join(ROOT, 'config', 'model-settings.json');
  if (fs.existsSync(settingsSrc)) {
    fs.mkdirSync(path.join(targetDir, 'config'), { recursive: true });
    fs.copyFileSync(settingsSrc, path.join(targetDir, 'config', 'model-settings.json'));
  }
}

function createZip(sourceFolder, zipPath) {
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  if (process.platform === 'win32') {
    const psCmd = `Compress-Archive -Path '${sourceFolder.replace(/'/g, "''")}\\*' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`;
    execFileSync('powershell', ['-NoProfile', '-Command', psCmd], { stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: sourceFolder, stdio: 'inherit' });
  }
}

function createTarGz(sourceFolder, tarGzPath) {
  if (fs.existsSync(tarGzPath)) fs.unlinkSync(tarGzPath);
  execFileSync('tar', ['-czf', tarGzPath, '-C', sourceFolder, '.'], { stdio: 'inherit' });
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

console.log('========================================================');
console.log(`  Packaging Kiro-Claude-Bridge v${version} Releases`);
console.log('========================================================\n');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const artifacts = [];

// 1. Lightweight zero-dependency source bundles (.zip & .tar.gz)
const sourceName = `kiro-claude-bridge-source-v${version}`;
const sourceDir = path.join(DIST, sourceName);
const sourceZip = path.join(DIST, `${sourceName}.zip`);
const sourceTarGz = path.join(DIST, `${sourceName}.tar.gz`);

copyAppFiles(sourceDir);
createZip(sourceDir, sourceZip);
createTarGz(sourceDir, sourceTarGz);
artifacts.push(sourceZip, sourceTarGz);
console.log(`[OK] Source plug-and-play ZIP: ${sourceZip}`);
console.log(`[OK] Source plug-and-play TGZ: ${sourceTarGz}`);

// 2. Self-contained Windows x64 Portable Bundle (Includes node.exe runtime — works without Node installed!)
if (process.platform === 'win32') {
  const portableName = `kiro-claude-bridge-win-${process.arch}-portable-v${version}`;
  const portableDir = path.join(DIST, portableName);
  const portableZip = path.join(DIST, `${portableName}.zip`);
  copyAppFiles(portableDir);

  const runtimeDir = path.join(portableDir, 'runtime');
  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.copyFileSync(process.execPath, path.join(runtimeDir, 'node.exe'));

  createZip(portableDir, portableZip);
  fs.rmSync(portableDir, { recursive: true, force: true });
  artifacts.push(portableZip);
  console.log(`[OK] Portable zero-install bundle: ${portableZip}`);
}

fs.rmSync(sourceDir, { recursive: true, force: true });

// 3. Generate SHA256SUMS.txt
const checksumLines = artifacts
  .map((filePath) => `${sha256File(filePath)}  ${path.basename(filePath)}`)
  .sort((a, b) => a.split('  ')[1].localeCompare(b.split('  ')[1]));
const checksumFile = path.join(DIST, 'SHA256SUMS.txt');
fs.writeFileSync(checksumFile, `${checksumLines.join('\n')}\n`, 'utf8');
console.log(`[OK] Reproducible SHA256 checksums: ${checksumFile}`);

console.log('\n[DONE] Packaging completed cleanly in dist/');
