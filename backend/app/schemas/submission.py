import re
from pydantic import BaseModel, EmailStr, field_validator


class SubmissionCreate(BaseModel):
    github_url: str
    email: EmailStr

    @field_validator("github_url")
    @classmethod
    def validate_github_url(cls, v: str) -> str:
        pattern = r"^https://github\.com/[^/\s]+/[^/\s]+/?$"
        if not re.match(pattern, v.strip()):
            raise ValueError(
                "Must be a valid public GitHub URL: https://github.com/owner/repo"
            )
        return v.strip().rstrip("/")


class SubmissionResponse(BaseModel):
    id: str
    status: str
    message: str
