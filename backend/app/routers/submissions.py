import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.submission import Submission, SubmissionStatus
from app.schemas.submission import SubmissionCreate, SubmissionResponse
from app.services.github import parse_github_url, fetch_repo_data
from app.services.roast import generate_roast
from app.services.email import send_roast_email

logger = logging.getLogger(__name__)
router = APIRouter(tags=["submissions"])


@router.post("/submissions", response_model=SubmissionResponse, status_code=202)
async def create_submission(data: SubmissionCreate, db: Session = Depends(get_db)):
    try:
        owner, repo_name = parse_github_url(data.github_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    submission = Submission(
        github_url=data.github_url,
        repo_owner=owner,
        repo_name=repo_name,
        email=data.email,
        status=SubmissionStatus.pending,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    try:
        submission.status = SubmissionStatus.processing
        db.commit()

        repo_data = await fetch_repo_data(owner, repo_name)
        roast_text = await generate_roast(repo_data)
        send_roast_email(data.email, repo_name, roast_text)

        submission.status = SubmissionStatus.completed
        submission.roast_text = roast_text
        submission.completed_at = datetime.now(timezone.utc)
        db.commit()

        logger.info("Submission %s completed for %s", submission.id, data.email)

    except HTTPException:
        submission.status = SubmissionStatus.failed
        submission.error_message = "GitHub repo not found or rate limited"
        submission.completed_at = datetime.now(timezone.utc)
        db.commit()
        raise

    except Exception as e:
        logger.exception("Submission %s failed: %s", submission.id, e)
        submission.status = SubmissionStatus.failed
        submission.error_message = str(e)[:500]
        submission.completed_at = datetime.now(timezone.utc)
        db.commit()
        raise HTTPException(
            status_code=500,
            detail="Something went wrong generating your roast. Please try again!",
        )

    return SubmissionResponse(
        id=str(submission.id),
        status=submission.status.value,
        message="Roast incoming! Check your email in about 30 seconds. 🔥",
    )
