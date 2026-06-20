from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "AI Assignment Roaster"
    DATABASE_URL: str
    OPENAI_API_KEY: str
    GMAIL_USER: str
    GMAIL_APP_PASSWORD: str
    GITHUB_TOKEN: str = ""
    FRONTEND_URL: str = "http://localhost:5173"
    BACKEND_URL: str = "http://localhost:8000"

    @property
    def ALLOWED_ORIGINS(self) -> List[str]:
        return [self.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000", "http://localhost:5174"]

    class Config:
        env_file = ".env"


settings = Settings()
