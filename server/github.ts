import { Octokit } from '@octokit/rest';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? 'repl ' + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
    ? 'depl ' + process.env.WEB_REPL_RENEWAL
    : null;

  if (!xReplitToken) {
    throw new Error('X-Replit-Token not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X-Replit-Token': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getUncachableGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

const REPO_NAME = 'alchegrid-community';
const LEVELS_DIR = 'levels';
const INDEX_FILE = 'index.json';

interface LevelMeta {
  id: string;
  name: string;
  size: number;
  elements: string[];
  plays: number;
  likes: number;
  createdAt: string;
  publishedAt: string;
}

async function getOwner(): Promise<string> {
  const octokit = await getUncachableGitHubClient();
  const { data } = await octokit.users.getAuthenticated();
  return data.login;
}

export async function ensureRepo(): Promise<{ owner: string; repo: string }> {
  const octokit = await getUncachableGitHubClient();
  const owner = await getOwner();

  try {
    await octokit.repos.get({ owner, repo: REPO_NAME });
  } catch (e: any) {
    if (e.status === 404) {
      await octokit.repos.createForAuthenticatedUser({
        name: REPO_NAME,
        description: 'Alchegrid community levels shared between players',
        auto_init: true,
        has_issues: false,
        has_wiki: false,
      });
      await new Promise(r => setTimeout(r, 2000));
      await octokit.repos.createOrUpdateFileContents({
        owner,
        repo: REPO_NAME,
        path: INDEX_FILE,
        message: 'Initialize level index',
        content: Buffer.from(JSON.stringify([], null, 2)).toString('base64'),
      });
    } else {
      throw e;
    }
  }

  return { owner, repo: REPO_NAME };
}

async function getFileSha(owner: string, repo: string, path: string): Promise<string | null> {
  const octokit = await getUncachableGitHubClient();
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path });
    if (!Array.isArray(data) && 'sha' in data) {
      return data.sha;
    }
    return null;
  } catch (e: any) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function publishLevelToGithub(level: any): Promise<void> {
  const octokit = await getUncachableGitHubClient();
  const { owner, repo } = await ensureRepo();

  const levelPath = `${LEVELS_DIR}/${level.id}.json`;
  const content = Buffer.from(JSON.stringify(level, null, 2)).toString('base64');

  const existingSha = await getFileSha(owner, repo, levelPath);
  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: levelPath,
    message: `Add community level: ${level.name}`,
    content,
    ...(existingSha ? { sha: existingSha } : {}),
  });

  const indexSha = await getFileSha(owner, repo, INDEX_FILE);
  let index: LevelMeta[] = [];
  if (indexSha) {
    const { data } = await octokit.repos.getContent({ owner, repo, path: INDEX_FILE });
    if (!Array.isArray(data) && 'content' in data) {
      index = JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));
    }
  }

  const meta: LevelMeta = {
    id: level.id,
    name: level.name,
    size: level.size,
    elements: level.elements,
    plays: level.plays || 0,
    likes: level.likes || 0,
    createdAt: level.createdAt,
    publishedAt: level.publishedAt || level.createdAt,
  };

  const existingIdx = index.findIndex(m => m.id === level.id);
  if (existingIdx >= 0) {
    index[existingIdx] = meta;
  } else {
    index.unshift(meta);
  }

  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: INDEX_FILE,
    message: `Update index: ${level.name}`,
    content: Buffer.from(JSON.stringify(index, null, 2)).toString('base64'),
    ...(indexSha ? { sha: indexSha } : {}),
  });
}

export async function fetchCommunityIndex(): Promise<LevelMeta[]> {
  const octokit = await getUncachableGitHubClient();
  const { owner, repo } = await ensureRepo();

  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path: INDEX_FILE });
    if (!Array.isArray(data) && 'content' in data) {
      return JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));
    }
  } catch (e: any) {
    if (e.status === 404) return [];
    throw e;
  }
  return [];
}

export async function fetchCommunityLevel(levelId: string): Promise<any | null> {
  const octokit = await getUncachableGitHubClient();
  const { owner, repo } = await ensureRepo();
  const levelPath = `${LEVELS_DIR}/${levelId}.json`;

  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path: levelPath });
    if (!Array.isArray(data) && 'content' in data) {
      return JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));
    }
  } catch (e: any) {
    if (e.status === 404) return null;
    throw e;
  }
  return null;
}

export async function fetchAllCommunityLevels(): Promise<any[]> {
  const index = await fetchCommunityIndex();
  const octokit = await getUncachableGitHubClient();
  const { owner, repo } = await ensureRepo();
  const levels: any[] = [];

  for (const meta of index) {
    try {
      const levelPath = `${LEVELS_DIR}/${meta.id}.json`;
      const { data } = await octokit.repos.getContent({ owner, repo, path: levelPath });
      if (!Array.isArray(data) && 'content' in data) {
        const level = JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));
        levels.push(level);
      }
    } catch {
    }
  }

  return levels;
}

export async function deleteLevelFromGithub(levelId: string): Promise<void> {
  const octokit = await getUncachableGitHubClient();
  const { owner, repo } = await ensureRepo();
  const levelPath = `${LEVELS_DIR}/${levelId}.json`;

  const sha = await getFileSha(owner, repo, levelPath);
  if (sha) {
    await octokit.repos.deleteFile({
      owner,
      repo,
      path: levelPath,
      message: `Delete community level: ${levelId}`,
      sha,
    });
  }

  const indexSha = await getFileSha(owner, repo, INDEX_FILE);
  if (indexSha) {
    const { data } = await octokit.repos.getContent({ owner, repo, path: INDEX_FILE });
    if (!Array.isArray(data) && 'content' in data) {
      let index: LevelMeta[] = JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8'));
      index = index.filter(m => m.id !== levelId);
      await octokit.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: INDEX_FILE,
        message: `Remove from index: ${levelId}`,
        content: Buffer.from(JSON.stringify(index, null, 2)).toString('base64'),
        sha: indexSha,
      });
    }
  }
}
