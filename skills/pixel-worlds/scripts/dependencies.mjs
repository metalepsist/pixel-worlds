export function setDirectVersion(manifest, name, target) {
  const section = ['dependencies', 'devDependencies', 'optionalDependencies'].find((key) => Object.hasOwn(manifest[key] || {}, name));
  if (!section) throw new Error(`${name} is not a direct dependency`);
  const before = manifest[section][name];
  manifest[section][name] = before.startsWith('^') ? `^${target}` : before.startsWith('~') ? `~${target}` : target;
}
