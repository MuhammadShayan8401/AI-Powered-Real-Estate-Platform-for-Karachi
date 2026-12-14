"""In-memory sliding-window limiter (single process). For several API instances, back this with Redis instead."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from .config import get_settings


class SlidingWindow:
    def __init__(self) -> None:
        self.events: dict[str, deque[float]] = defaultdict(deque)

    def _trim(self, key: str, window: float) -> deque[float]:
        q, now = self.events[key], time.monotonic()
        while q and now - q[0] > window:
            q.popleft()
        return q

    def count(self, key: str, window: float) -> int:
        return len(self._trim(key, window))

    def retry_after(self, key: str, window: float) -> int:
        q = self._trim(key, window)
        return max(1, int(window - (time.monotonic() - q[0]))) if q else 0

    def hit(self, key: str) -> None:
        self.events[key].append(time.monotonic())

    def clear(self, key: str) -> None:
        self.events.pop(key, None)

    def reset(self) -> None:
        self.events.clear()


limiter = SlidingWindow()


def client_ip(request: Request) -> str:
    if get_settings().trust_proxy:
        # The proxy appends the real client address last; earlier entries are client-supplied and spoofable.
        xff = request.headers.get("x-forwarded-for", "")
        if xff:
            return xff.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"


def _block(seconds: int) -> HTTPException:
    return HTTPException(429, f"Too many attempts. Try again in {seconds} seconds.", headers={"Retry-After": str(seconds)})


def check_login(scope: str, ip: str, email: str) -> None:
    s = get_settings()
    for key, limit in ((f"{scope}:{ip}:{email}", s.login_max_failures), (f"{scope}-ip:{ip}", s.ip_max_failures)):
        if limiter.count(key, s.login_window_s) >= limit:
            raise _block(limiter.retry_after(key, s.login_window_s))


def login_failed(scope: str, ip: str, email: str) -> None:
    limiter.hit(f"{scope}:{ip}:{email}")
    limiter.hit(f"{scope}-ip:{ip}")


def login_ok(scope: str, ip: str, email: str) -> None:
    limiter.clear(f"{scope}:{ip}:{email}")


def check_register(ip: str) -> None:
    s = get_settings()
    key = f"register:{ip}"
    if limiter.count(key, s.register_window_s) >= s.register_max:
        raise _block(limiter.retry_after(key, s.register_window_s))
    limiter.hit(key)
