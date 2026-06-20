import logging
from openai import AsyncOpenAI
from app.config import settings

logger = logging.getLogger(__name__)

_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = (
    "You are a brutally honest but secretly supportive senior software engineer "
    "who roasts code like a stand-up comedy roast. Be savage with the jokes, "
    "give real technical insights, and always end with ONE genuine compliment "
    "you had to search hard to find. Never break character. Structure your "
    "response exactly as requested."
)


async def generate_roast(repo_data: dict) -> str:
    """Send repo data to GPT-4o and return a formatted roast string."""
    commit_list = "\n".join(
        f"- [{c['date']}] {c['author']}: {c['message']}"
        for c in repo_data.get("commits", [])
    ) or "No commits found. Apparently pushing to prod is too mainstream."

    file_list = "\n".join(repo_data.get("file_tree", [])) or "Empty repo. Audacious."

    readme = repo_data.get("readme") or "No README. A bold choice that screams 'figure it out yourself'."

    prompt = f"""Roast this GitHub assignment repo:

REPO: {repo_data["name"]}
DESCRIPTION: {repo_data["description"]}
LANGUAGE: {repo_data["language"]}
STARS: {repo_data["stars"]} | FORKS: {repo_data["forks"]} | OPEN ISSUES: {repo_data["open_issues"]}
CREATED: {repo_data["created_at"]} | LAST UPDATED: {repo_data["updated_at"]}

README:
{readme[:2000]}

FILE TREE (first 50 files):
{file_list}

LAST 10 COMMITS:
{commit_list}

Respond in EXACTLY this format — no deviations:

🔥 ROAST REPORT: {repo_data["name"]}

📁 CODE QUALITY: [X]/10
[2-3 sentences]

📖 README QUALITY: [X]/10
[2-3 sentences]

📝 COMMIT HISTORY: [X]/10
[2-3 sentences]

🗂 PROJECT STRUCTURE: [X]/10
[2-3 sentences]

💀 OVERALL ROAST SCORE: [X]/10
[1-2 devastating sentences]

💡 THE ONE NICE THING (we searched hard):
[One genuine technical compliment]"""

    response = await _client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        temperature=0.9,
        max_tokens=1200,
    )
    roast = response.choices[0].message.content
    logger.info("Roast generated for repo: %s", repo_data["name"])
    return roast
