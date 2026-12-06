import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = (name) => readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), 'utf8');

test('a manual run of the develop workflow cannot publish another branch', () => {
  // The build job gates the deploy job (needs), so a skipped build skips the deploy.
  const develop = workflow('develop.yml');
  const build = develop.slice(develop.indexOf('\n  build:'), develop.indexOf('\n  deploy:'));
  assert.match(build, /if: github\.ref == 'refs\/heads\/develop'/);
  assert.match(develop, /deploy:\s+needs: build/);
});

test('only the develop branch may be promoted to main', () => {
  const policy = workflow('branch-policy.yml');
  assert.match(policy, /allowed = head == "develop"\n/);
  assert.ok(!/startswith/i.test(policy), 'a branch-name prefix would let any writer pass');
});
