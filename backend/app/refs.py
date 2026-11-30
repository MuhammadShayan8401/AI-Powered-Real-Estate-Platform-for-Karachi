"""Listing ids in the API contract: sample listings keep their numeric id; seller listings use a "u-" prefix (handoff guide)."""
import re
from typing import Annotated

from fastapi import Depends, HTTPException

_REF = re.compile(r"^(?:u-)?(\d{1,9})$")


def make_ref(p) -> int | str:
    return p.id if p.is_sample else f"u-{p.id}"


def parse_ref(ref: str) -> int:
    m = _REF.match(ref)
    if not m:
        raise HTTPException(404, "Listing not found.")
    return int(m.group(1))


def _pid(ref: str) -> int:
    return parse_ref(ref)


PID = Annotated[int, Depends(_pid)]  # path parameter must be named {ref}
