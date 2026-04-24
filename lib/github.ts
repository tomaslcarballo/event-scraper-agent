import { Octokit } from 'octokit';
import { Event } from '@/lib/schemas/event';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export async function uploadEventsToGithub(events: Event[]): Promise<void> {
  const repo = process.env.GITHUB_REPO || 'usuario/repo';
  const path = process.env.GITHUB_PATH || 'data/events.json';
  const [owner, name] = repo.split('/');

  try {
    console.log('[v0] Preparing to upload to GitHub:', repo, path);

    // Prepare the content
    const content = JSON.stringify(events, null, 2);
    const contentBase64 = Buffer.from(content).toString('base64');

    // Get current file SHA (for updates)
    let currentSha: string | undefined;
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo: name,
        path,
      });

      if ('sha' in data) {
        currentSha = data.sha;
        console.log('[v0] Found existing file with SHA:', currentSha);
      }
    } catch (error) {
      console.log('[v0] File does not exist yet, will create new file');
    }

    // Upload or update file
    const commitMessage = `Update events - ${new Date().toLocaleString('es-AR')}`;

    const response = await octokit.rest.repos.createOrUpdateFileContents({
      owner,
      repo: name,
      path,
      message: commitMessage,
      content: contentBase64,
      sha: currentSha,
    });

    console.log('[v0] Successfully uploaded to GitHub:', response.data.commit.html_url);
  } catch (error) {
    console.error('[v0] Error uploading to GitHub:', error);
    throw error;
  }
}

export async function getEventsFromGithub(): Promise<Event[]> {
  const repo = process.env.GITHUB_REPO || 'usuario/repo';
  const path = process.env.GITHUB_PATH || 'data/events.json';
  const [owner, name] = repo.split('/');

  try {
    console.log('[v0] Fetching events from GitHub:', repo, path);

    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo: name,
      path,
    });

    if ('content' in data && data.content) {
      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      const events = JSON.parse(content);
      console.log('[v0] Fetched', events.length, 'events from GitHub');
      return events;
    }

    return [];
  } catch (error) {
    console.error('[v0] Error fetching from GitHub:', error);
    return [];
  }
}
