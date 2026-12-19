/** Pawprint Host API 1.x capability checks, in addition to SDK 1.2.0 package validation. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const introduced = new Map([
  ['workspace.active', [1, 0, 0]],
  ['git.history.read', [1, 1, 0]],
  ['selection.read', [1, 2, 0]],
  ['card.propose', [1, 2, 0]],
]);

export function authorManifestErrors(input: unknown): string[] {
  if (!input || typeof input !== 'object') return ['manifest must be an object'];
  const manifest = input as Record<string, unknown>;
  const match = typeof manifest.hostApi === 'string' && /^(\^?)(1)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(manifest.hostApi);
  if (!match) return ['hostApi must be an exact or caret Host API 1.x version'];
  const lower = [Number(match[2]), Number(match[3]), Number(match[4])];
  if (lower[1] > 2 || (lower[1] === 2 && lower[2] > 0)) return ['hostApi requires a host newer than 1.2.0'];
  const required = manifest.permissions;
  const optional = manifest.optionalPermissions ?? [];
  if (!Array.isArray(required) || !Array.isArray(optional)) return ['permissions and optionalPermissions must be arrays'];
  const errors: string[] = [];
  const all = [...required, ...optional];
  for (const permission of all) {
    const minimum = introduced.get(permission);
    if (!minimum) errors.push(`Unknown Pawprint capability: ${String(permission)}`);
    else if (lower[1] < minimum[1] || (lower[1] === minimum[1] && lower[2] < minimum[2])) {
      errors.push(`${permission} requires hostApi >= ${minimum.join('.')}`);
    }
  }
  for (const [permission, dependency] of [['git.history.read', 'workspace.active'], ['card.propose', 'selection.read']]) {
    if (required.includes(permission) && !required.includes(dependency)) errors.push(`${permission} requires ${dependency} as a required capability`);
    else if (optional.includes(permission) && !all.includes(dependency)) errors.push(`${permission} requires ${dependency} to be declared`);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const file = process.argv[2] ?? 'manifest.json';
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    const errors = authorManifestErrors(file.endsWith('.paw') ? parsed.manifest : parsed);
    if (errors.length) throw Error(errors.join('\n'));
    console.log('Pawprint 1.2 capability check passed:', file);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
