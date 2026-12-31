const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { setTimeout: sleep } = require('node:timers/promises');

const repo = 'wych1987/tianjiyao-wiki';
const context = 'release/wiki-sitemap';
const url = 'https://wiki.tianjiyao.com/sitemap.xml';
const target = (id, attempt) => 'https://github.com/' + repo + '/actions/runs/' + id + '/attempts/' + attempt;
const api = (path, ...args) => JSON.parse(execFileSync('gh', ['api', 'repos/' + repo + '/' + path, ...args], { timeout: 30000 }));
const status = (sha, link, state, description) => api('statuses/' + sha, '-X', 'POST',
  '-f', 'context=' + context, '-f', 'target_url=' + link, '-f', 'state=' + state, '-f', 'description=' + description);

async function inspectSitemap(response, expected) {
  if (response.status === 403 && response.headers.get('cf-mitigated') === 'challenge') return 'challenge';
  if (response.status !== 200) return 'retry';
  const actual = createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');
  return actual === expected ? 'match' : 'retry';
}

function pendingDigest(entry, link) {
  if (entry?.context !== context || entry.creator?.login !== 'github-actions[bot]' ||
      entry.state !== 'pending' || entry.target_url !== link || !/^sha256:[a-f0-9]{64}$/.test(entry.description)) {
    throw new Error('当前发布没有可核验的待办记录');
  }
  return entry.description.slice(7);
}

async function check(expected) {
  return inspectSitemap(await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) }), expected);
}

async function verifyCI(inspect = check, publish = status) {
  const { EXPECTED, GITHUB_SHA, GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT } = process.env;
  if (!/^[a-f0-9]{64}$/.test(EXPECTED)) throw new Error('缺少构建时的 sitemap 校验值');
  const link = target(GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT);
  for (const delay of [0, 10, 30, 60, 120, 180, 240]) {
    await sleep(delay * 1000);
    const result = await inspect(EXPECTED).catch(error => console.warn(error.message));
    if (result === 'match') {
      publish(GITHUB_SHA, link, 'success', '正式域名与构建产物一致 sha256:' + EXPECTED);
      return console.log('正式域名 sitemap 与构建产物一致', EXPECTED);
    }
    if (result === 'challenge') {
      publish(GITHUB_SHA, link, 'pending', 'sha256:' + EXPECTED);
      console.log('::warning::Cloudflare 要求验证。请在可访问正式域名的设备运行 npm run verify:public，结果见 release/wiki-sitemap。');
      return;
    }
  }
  publish(GITHUB_SHA, link, 'failure', '无法确认正式域名 sitemap 与构建产物一致');
  throw new Error('无法确认正式域名 sitemap 与构建产物一致');
}

async function verifyPublic() {
  const head = () => api('git/ref/heads/main').object.sha;
  const sha = head();
  const run = api('actions/workflows/jekyll.yml/runs?branch=main&head_sha=' + sha + '&per_page=1').workflow_runs[0];
  if (run?.head_sha !== sha || run.head_repository?.full_name !== repo || run.conclusion !== 'success') {
    throw new Error('当前 main 尚未成功发布');
  }
  const link = target(run.id, run.run_attempt);
  const expected = () => pendingDigest(api('commits/' + sha + '/statuses?per_page=100').find(s => s.context === context), link);
  const digest = expected();
  if (await check(digest) !== 'match' || head() !== sha || expected() !== digest) {
    throw new Error('正式域名校验未通过或发布已变化，保留待验状态');
  }
  status(sha, link, 'success', '正式域名与构建产物一致 sha256:' + digest);
  console.log(url, sha, digest);
}

module.exports = { inspectSitemap, pendingDigest, verifyCI };

if (require.main === module) {
  (process.argv.includes('--ci') ? verifyCI() : verifyPublic()).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
