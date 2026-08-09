"""
Load schemes, portals, and resources from CSV files under the project `data/` folder.

`resources.csv` may use the legacy shape (specialty, phone, location, …) or the NGO export
shape (category, contact, city, state, services, working_hours, verified). Intents and
scheme sectors are inferred when `intents` / `scheme_categories` columns are omitted.

Override directory with env JAN_SAMPARK_DATA_DIR (absolute or relative to cwd).
"""

from __future__ import annotations

import csv
import os
import re
from pathlib import Path
from typing import Any

_SERVER_DIR = Path(__file__).resolve().parent

# Resolved once per process (cleared in reload_catalog) so CSV path is stable after first lookup.
_resolved_data_dir: Path | None = None


def _candidate_data_dirs() -> list[Path]:
    """Directories that may contain schemes.csv (first match wins in _data_dir)."""
    out: list[Path] = []
    env = os.environ.get("JAN_SAMPARK_DATA_DIR", "").strip()
    if env:
        out.append(Path(env).expanduser().resolve())
    # Repo layout: jan-sampark/data (sibling of server/)
    out.append(_SERVER_DIR.parent / "data")
    # Deployments that bundle CSV next to the app
    out.append(_SERVER_DIR / "data")
    # Running from repo root or server/ with cwd-based data/
    out.append(Path.cwd() / "data")
    out.append(Path.cwd().parent / "data")

    seen: set[str] = set()
    uniq: list[Path] = []
    for p in out:
        try:
            key = str(p.resolve())
        except OSError:
            continue
        if key not in seen:
            seen.add(key)
            uniq.append(p.resolve())
    return uniq


def _data_dir() -> Path:
    """
    Directory containing schemes.csv, portals.csv, resources.csv.

    Override with JAN_SAMPARK_DATA_DIR. Otherwise picks the first candidate
    where schemes.csv exists; falls back to <repo>/data even if missing (empty catalog).
    """
    global _resolved_data_dir
    if _resolved_data_dir is not None:
        return _resolved_data_dir

    for root in _candidate_data_dirs():
        if (root / "schemes.csv").is_file():
            _resolved_data_dir = root
            print(f"datasets_csv: loading CSVs from {_resolved_data_dir}")
            return _resolved_data_dir

    fallback = (_SERVER_DIR.parent / "data").resolve()
    _resolved_data_dir = fallback
    print(
        "datasets_csv: WARNING — schemes.csv not found. Tried:\n  "
        + "\n  ".join(str(p) for p in _candidate_data_dirs())
        + f"\n  Using fallback directory (empty): {fallback}"
    )
    return _resolved_data_dir


def data_dir_used() -> Path:
    """Absolute data directory after resolution (for health logs)."""
    return _data_dir()


def _norm_header(key: str) -> str:
    return re.sub(r"\s+", "_", key.strip().lower())


def _read_csv_rows(filename: str) -> list[dict[str, str]]:
    path = _data_dir() / filename
    if not path.is_file():
        return []
    rows: list[dict[str, str]] = []
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames:
            return []
        field_map = {h: _norm_header(h) for h in reader.fieldnames if h}
        for raw in reader:
            row: dict[str, str] = {}
            for k, v in raw.items():
                if k is None:
                    continue
                nk = field_map.get(k, _norm_header(k))
                row[nk] = (v or "").strip()
            rows.append(row)
    return rows


def _active(row: dict[str, str]) -> bool:
    v = (row.get("is_active") or "1").strip().lower()
    return v in ("1", "true", "yes", "y", "")


def _split_list(s: str) -> list[str]:
    if not s.strip():
        return []
    return [x.strip().lower() for x in s.split(",") if x.strip()]


def _int_or_none(s: str) -> int | None:
    s = (s or "").strip()
    if not s:
        return None
    try:
        return int(s)
    except ValueError:
        return None


def load_schemes() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for i, row in enumerate(_read_csv_rows("schemes.csv")):
        if not _active(row):
            continue
        sid = _int_or_none(row.get("id", "")) or (i + 1)
        tags = tuple(x.strip() for x in (row.get("tags") or "").split(",") if x.strip())
        out.append(
            {
                "id": sid,
                "name": row.get("name", "") or "—",
                "benefit": row.get("benefit", "") or "—",
                "details": row.get("details", "") or "",
                "deadline": row.get("deadline", "") or "—",
                "deadlineColor": row.get("deadline_color", "") or "#10B981",
                "category": row.get("category", "") or "General",
                "description": row.get("description", "") or "",
                "ministry": row.get("ministry", "") or "—",
                "tags": tags,
                "applyUrl": (row.get("apply_url") or "").strip() or None,
                "min_age": _int_or_none(row.get("min_age", "")),
                "max_age": _int_or_none(row.get("max_age", "")),
                "states": _split_list(row.get("states", "")),
                "genders": _split_list(row.get("genders", "")),
                "category_filter": [x.strip().upper() for x in (row.get("category_filter") or "").split(",") if x.strip()],
                "bpl_required": (row.get("bpl_required") or "").strip().lower(),
                "occupations": [x.strip() for x in (row.get("occupations") or "").split(",") if x.strip()],
                "intents": [x.strip().lower() for x in (row.get("intents") or "").split(",") if x.strip()],
            }
        )
    return out


def load_portals() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for i, row in enumerate(_read_csv_rows("portals.csv")):
        if not _active(row):
            continue
        pid = _int_or_none(row.get("id", "")) or (i + 1)
        tags = tuple(x.strip() for x in (row.get("tags") or "").split(",") if x.strip())
        out.append(
            {
                "id": pid,
                "name": row.get("name", "") or "—",
                "description": row.get("description", "") or "",
                "url": (row.get("url") or "").strip(),
                "ministry": row.get("ministry", "") or "",
                "category": row.get("category", "") or "",
                "tags": tags,
                "states": _split_list(row.get("states", "")),
                "intents": [x.strip().lower() for x in (row.get("intents") or "").split(",") if x.strip()],
            }
        )
    return [p for p in out if p["url"]]


def _resource_row_active(row: dict[str, str]) -> bool:
    """NGO exports use `verified`; legacy rows use `is_active`."""
    v = (row.get("verified") or "").strip().lower()
    if v in ("0", "false", "no", "n"):
        return False
    return _active(row)


def _norm_website(url: str) -> str:
    u = (url or "").strip()
    if not u or u == "—":
        return "—"
    if u.startswith("http://") or u.startswith("https://"):
        return u
    return "https://" + u.lstrip("/")


# NGO CSV `category` → classifier-aligned intents + scheme `category`-style sectors (for intent pools).
_NGO_CATEGORY_DEFAULTS: dict[str, tuple[list[str], list[str]]] = {
    "Child Welfare": (["education_support", "scheme_education"], ["Education"]),
    "Disaster Relief": (["general_assistance", "info_general"], []),
    "Education": (["education_support", "scheme_education"], ["Education"]),
    "Elderly Care": (["healthcare_support", "scheme_healthcare"], ["Healthcare"]),
    "Women Empowerment": (
        ["business_support", "scheme_business", "education_support", "scheme_education"],
        ["Business", "Education"],
    ),
    "Legal Aid": (["general_assistance", "info_general"], ["Government"]),
    "Environment": (["general_assistance", "info_general"], []),
    "Child Care": (["education_support", "scheme_education"], ["Education"]),
    "Disability Support": (
        ["healthcare_support", "scheme_healthcare", "education_support", "scheme_education"],
        ["Healthcare", "Education"],
    ),
    "Women Rights": (["business_support", "scheme_business", "education_support"], ["Business", "Education"]),
    "Mental Health": (["healthcare_support", "scheme_healthcare"], ["Healthcare"]),
    "Food Security": (["general_assistance", "info_general"], []),
    "Health & Education": (
        ["healthcare_support", "scheme_healthcare", "education_support", "scheme_education"],
        ["Healthcare", "Education"],
    ),
    "Skill Development": (["business_support", "scheme_business"], ["Business"]),
    "Rural Development": (
        ["agriculture_support", "scheme_agriculture", "business_support", "scheme_business"],
        ["Agriculture", "Business"],
    ),
    "Child Nutrition": (
        ["education_support", "scheme_education", "healthcare_support", "scheme_healthcare"],
        ["Education", "Healthcare"],
    ),
    "Animal Welfare": (["general_assistance", "info_general"], []),
    "Volunteering": (["general_assistance", "info_general"], []),
    "Women Support": (
        ["healthcare_support", "scheme_healthcare", "business_support", "scheme_business"],
        ["Healthcare", "Business"],
    ),
    "Healthcare": (["healthcare_support", "scheme_healthcare"], ["Healthcare"]),
}


def _infer_ngo_meta(category: str, services: str) -> tuple[list[str], list[str], set[str]]:
    """Derive intents, scheme_categories, and extra tags from NGO category + services text."""
    cat = (category or "").strip()
    serv = (services or "").lower()
    intents: set[str] = set()
    sectors: set[str] = set()
    tagz: set[str] = set()

    base = _NGO_CATEGORY_DEFAULTS.get(cat)
    if base:
        intents.update(base[0])
        sectors.update(base[1])
    else:
        intents.update(["general_assistance", "info_general"])

    def add_tokens(*words: str) -> None:
        tagz.update(w.lower() for w in words if w)

    if any(w in serv for w in ("agriculture", "farming", "farmer", "kisan", "crop", "livestock", "dairy")):
        intents.update(["agriculture_support", "scheme_agriculture"])
        sectors.add("Agriculture")
        add_tokens("agriculture", "farmer")
    if any(w in serv for w in ("watershed", "tree plantation", "irrigation", "soil", "organic farming")):
        intents.update(["agriculture_support", "scheme_agriculture"])
        sectors.add("Agriculture")
        add_tokens("agriculture", "watershed")
    if any(
        w in serv
        for w in (
            "health",
            "medical",
            "hospital",
            "patient",
            "disease",
            "leprosy",
            "cancer",
            "therapy",
            "mental health",
            "nutrition",
            "palliative",
            "tb ",
            " tb",
            "eye care",
            "filariasis",
        )
    ):
        intents.update(["healthcare_support", "scheme_healthcare"])
        sectors.add("Healthcare")
        add_tokens("health")
    if any(w in serv for w in ("water", "sanitation", "sewage", "toilet", "drainage")):
        intents.update(["complaint_water", "water_and_basic_services"])
        sectors.update(["Government", "Housing"])
        add_tokens("water", "sanitation")
    if any(w in serv for w in ("housing", "shelter", "homeless")):
        intents.update(["housing_support", "scheme_housing"])
        sectors.add("Housing")
        add_tokens("housing")
    if any(w in serv for w in ("education", "literacy", "school", "scholarship", "student", "teacher")):
        intents.update(["education_support", "scheme_education"])
        sectors.add("Education")
        add_tokens("education")
    if any(w in serv for w in ("skill", "livelihood", "vocational", "microfinance", "enterprise", "self-help", "handicraft")):
        intents.update(["business_support", "scheme_business"])
        sectors.add("Business")
        add_tokens("business", "skill")
    if any(w in serv for w in ("legal aid", "legal awareness", "litigation", "juvenile justice", "public interest litigation")):
        sectors.add("Government")
        add_tokens("legal")
    if any(w in serv for w in ("electricity", "power cut", "bijli")):
        intents.update(["complaint_electricity", "water_and_basic_services"])
        sectors.add("Government")
    if any(w in serv for w in ("food", "hunger", "meal", "nutrition programme", "feeding")):
        add_tokens("food")

    if cat:
        add_tokens(*re.findall(r"[\w\u0900-\u097F]+", cat.lower()))

    dedup_intents = list(dict.fromkeys(intents))
    dedup_sectors = list(dict.fromkeys(sectors))
    return dedup_intents, dedup_sectors, tagz


def load_resources() -> list[dict[str, Any]]:
    """
    Loads data/resources.csv.

    Supports:
    - Legacy columns: specialty, phone, location, description, tags, states, intents, is_active
    - NGO dataset columns: category, contact, city, state, address, services, working_hours, verified
    Optional overrides: intents, scheme_categories, tags (comma-separated), is_active

    Inferred `intents` + `scheme_categories` match eligibility_engine intent pools (same as schemes).
    """
    out: list[dict[str, Any]] = []
    for i, row in enumerate(_read_csv_rows("resources.csv")):
        if not _resource_row_active(row):
            continue
        rid = _int_or_none(row.get("id", "")) or (i + 1)
        name = row.get("name", "") or "—"
        category_display = (row.get("category") or row.get("specialty") or "").strip() or "General"
        specialty = category_display

        phone = (row.get("contact") or row.get("phone", "") or "").strip() or "—"
        website = _norm_website(row.get("website", "") or "")

        city = (row.get("city") or "").strip()
        st_name = (row.get("state") or "").strip()
        if city and st_name:
            location = f"{city}, {st_name}"
        elif st_name:
            location = st_name
        else:
            location = (row.get("location", "") or "").strip() or "—"

        services = (row.get("services") or "").strip()
        wh = (row.get("working_hours") or "").strip()
        addr = (row.get("address") or "").strip()

        if services or wh:
            desc_parts: list[str] = []
            if services:
                desc_parts.append(services)
            if wh:
                desc_parts.append(f"Hours: {wh}")
            if addr and (row.get("services") or row.get("contact")):
                desc_parts.append(addr)
            description = " · ".join(desc_parts)
        else:
            description = (row.get("description") or "").strip()

        states_multi = (row.get("states", "") or "").strip()
        if states_multi:
            states_list = _split_list(states_multi)
        elif st_name:
            states_list = [st_name.lower()]
        else:
            states_list = _split_list(row.get("states", ""))

        intents_explicit = [x.strip().lower() for x in (row.get("intents") or "").split(",") if x.strip()]
        sc_explicit = [x.strip() for x in (row.get("scheme_categories") or "").split(",") if x.strip()]

        inf_intents, inf_sectors, inf_tags = _infer_ngo_meta(category_display, services)
        intents = intents_explicit if intents_explicit else inf_intents
        scheme_categories = sc_explicit if sc_explicit else inf_sectors

        tags_csv = row.get("tags") or ""
        tags_explicit = [x.strip() for x in tags_csv.split(",") if x.strip()]
        tag_set = {t.lower() for t in tags_explicit} if tags_explicit else set()
        tag_set.update(inf_tags)
        for t in re.findall(r"[\w\u0900-\u097F]+", f"{category_display} {services}".lower()):
            if len(t) > 2:
                tag_set.add(t)
        tags = tuple(sorted(tag_set))[:24]

        out.append(
            {
                "id": rid,
                "name": name,
                "specialty": specialty,
                "phone": phone,
                "website": website or "—",
                "location": location,
                "description": description,
                "tags": tags,
                "states": states_list,
                "intents": intents,
                "scheme_categories": scheme_categories,
            }
        )
    return out


_catalog: dict[str, list[dict[str, Any]]] | None = None


def get_catalog() -> dict[str, list[dict[str, Any]]]:
    global _catalog
    if _catalog is None:
        _catalog = {
            "schemes": load_schemes(),
            "portals": load_portals(),
            "resources": load_resources(),
        }
        ns = len(_catalog["schemes"])
        if ns == 0:
            print(
                "datasets_csv: 0 schemes loaded — place schemes.csv in the data directory "
                "or set JAN_SAMPARK_DATA_DIR to the folder containing schemes.csv."
            )
    return _catalog


def reload_catalog() -> dict[str, list[dict[str, Any]]]:
    global _catalog, _resolved_data_dir
    _catalog = None
    _resolved_data_dir = None
    return get_catalog()
