import re
import base64
import logging
import httpx
from fastapi import HTTPException
from app.config import settings

logger = logging.getLogger(__name__)


def parse_github_url(url: str) -> tuple[str, str]:
    """Parse 'https://github.com/owner/repo' into (owner, repo)."""
    pattern = r"^https://github\.com/([^/\s]+)/([^/\s]+?)(?:\.git)?/?$"
    match = re.match(pattern, url.strip())
    if not match:
        raise ValueError(
            "Invalid GitHub URL. Use format: https://github.com/username/repository"
        )
    return match.group(1), match.group(2)


async def fetch_repo_data(owner: str, repo: str) -> dict:
    """Fetch repo metadata, README, file tree, and last 10 commits."""
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if settings.GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"

    async with httpx.AsyncClient(timeout=20.0) as client:
        # Repo metadata
        r = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}", headers=headers
        )
        if r.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Repo not found or is private. Make sure the repo is public.",
            )
        if r.status_code in (403, 429):
            raise HTTPException(
                status_code=429,
                detail="GitHub rate limit reached. Try again in a minute.",
            )
        r.raise_for_status()
        meta = r.json()

        # README
        readme_text = ""
        readme_r = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/contents/README.md",
            headers=headers,
        )
        if readme_r.status_code == 200:
            try:
                raw = readme_r.json().get("content", "")
                readme_text = base64.b64decode(raw).decode("utf-8", errors="replace")[:3000]
            except Exception:
                readme_text = ""

        # File tree
        tree_r = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/git/trees/HEAD?recursive=1",
            headers=headers,
        )
        file_tree: list[str] = []
        if tree_r.status_code == 200:
            blobs = [
                item["path"]
                for item in tree_r.json().get("tree", [])
                if item["type"] == "blob" and not item["path"].startswith(".git")
            ]
            file_tree = blobs[:50]

        # Commits
        commits_r = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/commits?per_page=10",
            headers=headers,
        )
        commits: list[dict] = []
        if commits_r.status_code == 200:
            for c in commits_r.json():
                commits.append(
                    {
                        "message": c["commit"]["message"].splitlines()[0][:120],
                        "author": c["commit"]["author"]["name"],
                        "date": c["commit"]["author"]["date"][:10],
                    }
                )

    logger.info("Fetched repo data for %s/%s", owner, repo)
    return {
        "name": meta.get("name", repo),
        "description": meta.get("description") or "No description provided",
        "language": meta.get("language") or "Unknown",
        "stars": meta.get("stargazers_count", 0),
        "forks": meta.get("forks_count", 0),
        "open_issues": meta.get("open_issues_count", 0),
        "created_at": meta.get("created_at", "")[:10],
        "updated_at": meta.get("updated_at", "")[:10],
        "readme": readme_text,
        "file_tree": file_tree,
        "commits": commits,
    }
