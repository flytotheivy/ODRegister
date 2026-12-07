"""HVD classes and public portal link handling for the annual planning workflow."""

import json
import re
import ssl
from pathlib import Path
from typing import Literal, get_args
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, HTTPSHandler, Request, build_opener

HvdCategory = Literal[
    "geospatial",
    "earth_observation_environment",
    "meteorological",
    "statistics",
    "companies_company_ownership",
    "mobility",
]
HVD_CATEGORIES = get_args(HvdCategory)
HVD_FIELDS = ("is_hvd", "hvd_category", "hvd_portal_url")
PORTAL_ORIGIN = "https://data.gov.rs"
DETAIL = re.compile(r"/(?:(?:sr|sl|en)/)?datasets/([a-zA-Z0-9-]{1,250})/?")
PORTAL_ID = re.compile(r"[0-9a-f]{24}")
MAX_RESPONSE_BYTES = 1024 * 1024


def normalize_portal_url(value: str | None) -> str | None:
    if value is None or not value.strip():
        return None
    url = urlsplit(value.strip())
    if url.scheme != "https" or url.netloc.lower() != "data.gov.rs":
        raise ValueError("Use a data.gov.rs dataset detail link")
    if not DETAIL.fullmatch(url.path):
        raise ValueError("Use a data.gov.rs dataset detail link")
    return PORTAL_ORIGIN + url.path.rstrip("/") + "/"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def portal_reference(value: str) -> dict[str, str]:
    normalized = normalize_portal_url(value)
    if not normalized:
        raise ValueError("Dataset URL required")
    match = DETAIL.fullmatch(urlsplit(normalized).path)
    request = Request(
        f"{PORTAL_ORIGIN}/api/1/datasets/{match.group(1)}/",
        headers={"Accept": "application/json"},
    )
    trust_paths = ssl.get_default_verify_paths()
    context = ssl.create_default_context()
    system_bundle = Path("/etc/ssl/cert.pem")
    if not trust_paths.cafile and not trust_paths.capath and system_bundle.is_file():
        context.load_verify_locations(cafile=str(system_bundle))
    opener = build_opener(NoRedirect(), HTTPSHandler(context=context))
    with opener.open(request, timeout=4.0) as response:
        content = response.read(MAX_RESPONSE_BYTES + 1)
    if len(content) > MAX_RESPONSE_BYTES:
        raise ValueError("Invalid portal response")
    data = json.loads(content)
    if not isinstance(data, dict):
        raise TypeError("Invalid portal response")
    identifier, title = data.get("id"), data.get("title")
    if not isinstance(identifier, str) or not PORTAL_ID.fullmatch(identifier):
        raise ValueError("Invalid portal dataset ID")
    if not isinstance(title, str) or not title.strip() or data.get("private"):
        raise ValueError("Invalid portal dataset")
    organization = data.get("organization")
    publisher = organization.get("name") if isinstance(organization, dict) else None
    return {
        "id": identifier,
        "title": title,
        "publisher": publisher if isinstance(publisher, str) else "",
        "url": f"{PORTAL_ORIGIN}/sr/datasets/{identifier}/",
    }
