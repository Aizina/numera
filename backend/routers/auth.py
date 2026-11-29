
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status,
)
from fastapi.security import (
    HTTPAuthorizationCredentials,
    HTTPBearer,
)

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from models import User, UserSession

from schemas.auth import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    LoginResponse,
)

from security import (
    hash_password,
    verify_password,
    generate_session_token,
    hash_token,
    SESSION_TTL_SECONDS,
    DUMMY_PASSWORD_HASH,
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)

bearer_scheme = HTTPBearer(auto_error=False)

DatabaseSession = Annotated[
    Session,
    Depends(get_db),
]


def unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired session",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_session(
    db: DatabaseSession,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
) -> UserSession:
    if credentials is None:
        raise unauthorized()

    token_hash = hash_token(credentials.credentials)

    statement = select(UserSession).where(
        UserSession.token_hash == token_hash,
        UserSession.expires_at
        > datetime.now(timezone.utc),
    )

    user_session = db.scalar(statement)

    if user_session is None:
        raise unauthorized()

    return user_session


def get_current_user(
    db: DatabaseSession,
    user_session: Annotated[
        UserSession,
        Depends(get_current_session),
    ],
) -> User:
    user = db.get(User, user_session.user_id)

    if user is None:
        raise unauthorized()

    return user


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterRequest,
    db: DatabaseSession,
):
    email = str(data.email).lower()

    user = User(
        name=data.name,
        email=email,
        password_hash=hash_password(data.password),
    )

    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    db.refresh(user)

    return user


@router.post(
    "/login",
    response_model=LoginResponse,
)
def login(
    data: LoginRequest,
    db: DatabaseSession,
):
    statement = select(User).where(
        User.email == str(data.email).lower()
    )

    user = db.scalar(statement)

    stored_hash = (
        user.password_hash
        if user is not None
        else DUMMY_PASSWORD_HASH
    )

    password_valid = verify_password(
        data.password,
        stored_hash,
    )

    if user is None or not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = generate_session_token()

    expires_at = datetime.now(
        timezone.utc
    ) + timedelta(seconds=SESSION_TTL_SECONDS)

    user_session = UserSession(
        token_hash=hash_token(token),
        user_id=user.id,
        expires_at=expires_at,
    )

    db.add(user_session)
    db.commit()

    return LoginResponse(
        access_token=token,
        expires_in=SESSION_TTL_SECONDS,
    )


@router.get(
    "/me",
    response_model=UserResponse,
)
def me(
    user: Annotated[
        User,
        Depends(get_current_user),
    ],
):
    return user


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def logout(
    db: DatabaseSession,
    user_session: Annotated[
        UserSession,
        Depends(get_current_session),
    ],
):
    db.delete(user_session)
    db.commit()

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )
