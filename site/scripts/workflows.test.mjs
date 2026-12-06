import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const workflow = (name) => readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), 'utf8');

test('a manual run of the develop workflow cannot publish another branch', () => {
  const develop = workflow('develop.yml');
  const build = develop.slice(develop.indexOf('\n  build:'), develop.indexOf('\n  deploy:'));
  // An active line (not a comment), with nothing appended that could make it always true.
  assert.match(build, /^    if: github\.ref == 'refs\/heads\/develop'$/m);
  // The build job gates the deploy job, so a skipped build skips the deploy.
  assert.match(develop.slice(develop.indexOf('\n  deploy:')), /^    needs: build$/m);
});

// Runs the policy script of branch-policy.yml itself, as the workflow does.
function promotion(head, headRepository) {
  const text = workflow('branch-policy.yml');
  const script = text
    .slice(text.indexOf("python3 - <<'PY'") + "python3 - <<'PY'".length, text.lastIndexOf('PY'))
    .split('\n')
    .map((line) => line.replace(/^ {10}/, ''))
    .join('\n');
  const env = {
    ...process.env,
    BASE_BRANCH: 'main',
    HEAD_BRANCH: head,
    BASE_REPOSITORY: 'contest-keeper/ck-website',
    HEAD_REPOSITORY: headRepository,
  };
  const run = spawnSync('python3', ['-c', script], { env, encoding: 'utf8' });
  return run.error ? null : run.status;
}

test('only this repository\'s develop branch may be promoted to main', (t) => {
  if (promotion('develop', 'contest-keeper/ck-website') === null) {
    // A missing resource is a printed skip, and a failure where CI says it must exist (house rule 11).
    assert.ok(!process.env.CK_PYTHON_REQUIRED, 'python3 is required here');
    return t.skip('python3 not found');
  }
  assert.equal(promotion('develop', 'contest-keeper/ck-website'), 0);
  assert.equal(promotion('develop', 'someone/ck-website'), 1, 'a fork named develop');
  assert.equal(promotion('release-please--branches--main', 'contest-keeper/ck-website'), 1);
  assert.equal(promotion('release-please--branches--main--x', 'contest-keeper/ck-website'), 1);
  assert.equal(promotion('feature/x', 'contest-keeper/ck-website'), 1);
});
