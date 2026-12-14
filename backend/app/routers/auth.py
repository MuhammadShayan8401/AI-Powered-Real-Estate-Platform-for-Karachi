from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from .. import tokens
from ..models import User
from ..ratelimit import check_login, check_register, client_ip, login_failed, login_ok
from ..schemas import LoginIn, ProfileUpdate, RefreshIn, RegisterIn, TokenOut, UserOut
from ..security import DB, CurrentUser, hash_password, verify_password

router = APIRouter(prefix="/api", tags=["auth"])


def _bad_login() -> HTTPException:
    return HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")


@router.post("/auth/register", response_model=TokenOut, status_code=201)
async def register(body: RegisterIn, db: DB, request: Request):
    check_register(client_ip(request))
    email = body.email.lower()
    if (await db.execute(select(User.id).where(User.email == email))).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")
    # Public sign-up can only ever create a normal user; admins are created by seeding or by another admin.
    user = User(email=email, name=body.name.strip(), phone=body.phone, password_hash=hash_password(body.password), role="User")
    db.add(user)
    await db.commit()
    return await tokens.issue(db, user)


async def _login(scope: str, body: LoginIn, db, request: Request, want_admin: bool) -> TokenOut:
    ip, email = client_ip(request), body.email.lower()
    check_login(scope, ip, email)
    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    ok = bool(user) and verify_password(body.password, user.password_hash) and user.is_active
    if want_admin and ok and user.role != "Admin":
        ok = False  # same message for every failure so the endpoint cannot be used to discover admin emails
    if not ok:
        login_failed(scope, ip, email)
        raise _bad_login()
    if not want_admin and user.role == "Admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "That is not a normal user account. Administrators sign in on the separate admin page.")
    login_ok(scope, ip, email)
    return await tokens.issue(db, user)


@router.post("/auth/login", response_model=TokenOut)
async def login(body: LoginIn, db: DB, request: Request):
    return await _login("login", body, db, request, want_admin=False)


@router.post("/auth/admin/login", response_model=TokenOut)
async def admin_login(body: LoginIn, db: DB, request: Request):
    return await _login("admin", body, db, request, want_admin=True)


@router.post("/auth/refresh", response_model=TokenOut)
async def refresh(body: RefreshIn, db: DB):
    """Exchange a refresh token for a new access + refresh pair (the old refresh token stops working)."""
    return await tokens.rotate(db, body.refresh_token)


@router.post("/auth/logout", status_code=204)
async def logout(body: RefreshIn, db: DB):
    await tokens.revoke(db, body.refresh_token)


@router.get("/auth/me", response_model=UserOut)
async def me(user: CurrentUser):
    return user


@router.patch("/users/me", response_model=UserOut)
async def update_me(body: ProfileUpdate, user: CurrentUser, db: DB):
    if body.name is not None:
        user.name = body.name.strip()
    if body.phone is not None:
        user.phone = body.phone.strip() or None
    await db.commit()
    return user
