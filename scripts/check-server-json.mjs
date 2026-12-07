// Checks that server.json (the official MCP registry listing) matches package.json.
// The release workflow publishes both, so they must agree before a tag is pushed.
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const server = JSON.parse(readFileSync(new URL('../server.json', import.meta.url), 'utf8'));
const npmPackage = (server.packages ?? []).find((p) => p.registryType === 'npm');

const problems = [];
if (server.name !== pkg.mcpName) problems.push(`server.json name "${server.name}" is not package.json mcpName "${pkg.mcpName}"`);
if (server.version !== pkg.version) problems.push(`server.json version ${server.version} is not package.json version ${pkg.version}`);
if (!npmPackage) problems.push('server.json has no npm package entry');
else {
  if (npmPackage.identifier !== pkg.name) problems.push(`server.json package "${npmPackage.identifier}" is not "${pkg.name}"`);
  if (npmPackage.version !== pkg.version) problems.push(`server.json package version ${npmPackage.version} is not ${pkg.version}`);
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  console.error('Update server.json together with package.json.');
  process.exit(1);
}
console.log(`✓ server.json matches package.json (${pkg.name} ${pkg.version}, ${pkg.mcpName})`);
