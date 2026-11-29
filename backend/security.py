import hashlib
import secrets

from pwdlib import PasswordHash


password_hasher = PasswordHash.recommended()

SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

DUMMY_PASSWORD_HASH = password_hasher.hash(
    secrets.token_urlsafe(32)
)


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(
    password: str,
    password_hash: str,
) -> bool:
    return password_hasher.verify(
        password,
        password_hash,
    )


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()