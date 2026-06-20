import smtplib
import ssl
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.config import settings

logger = logging.getLogger(__name__)


def send_roast_email(to_email: str, repo_name: str, roast_text: str) -> None:
    """Send the roast report to the student via Gmail SMTP."""
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"🔥 Your Code Has Been Roasted — {repo_name}"
    msg["From"] = f"AI Assignment Roaster <{settings.GMAIL_USER}>"
    msg["To"] = to_email

    plain = (
        roast_text
        + "\n\n---\nRoasted by AI Assignment Roaster\n"
        + "Don't shoot the messenger — your code did this to itself."
    )

    html = f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:'Courier New',monospace;background:#0d1117;color:#e6edf3;padding:32px;margin:0;">
  <div style="max-width:620px;margin:0 auto;">
    <h1 style="color:#ff6b35;font-size:26px;margin-bottom:4px;">🔥 AI Assignment Roaster</h1>
    <p style="color:#8b949e;margin-top:0;font-size:14px;">The verdict is in. Brace yourself.</p>
    <hr style="border:none;border-top:1px solid #30363d;margin:20px 0;">
    <pre style="white-space:pre-wrap;font-size:13px;line-height:1.8;color:#e6edf3;background:#161b22;padding:24px;border-radius:8px;border:1px solid #30363d;overflow-x:auto;">{roast_text}</pre>
    <hr style="border:none;border-top:1px solid #30363d;margin:20px 0;">
    <p style="color:#8b949e;font-size:11px;text-align:center;">
      Roasted by AI Assignment Roaster<br>
      Don't shoot the messenger — your code did this to itself.
    </p>
  </div>
</body>
</html>"""

    msg.attach(MIMEText(plain, "plain"))
    msg.attach(MIMEText(html, "html"))

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context) as server:
        server.login(settings.GMAIL_USER, settings.GMAIL_APP_PASSWORD)
        server.sendmail(settings.GMAIL_USER, to_email, msg.as_string())

    logger.info("Roast email sent to %s for repo %s", to_email, repo_name)
