"""
Rank schemes, portals, and resources (NGOs) from CSV catalogs using intent + eligibility.

Intent: optional DistilBERT (see intent_classifier.py) with keyword fallback.
Catalog: data/schemes.csv, data/portals.csv, data/resources.csv (override dir with JAN_SAMPARK_DATA_DIR).
"""

from __future__ import annotations

import os
import re
from typing import Any

from datasets_csv import get_catalog, reload_catalog
from intent_classifier import get_intent_classifier


def _env_truthy(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in ("1", "true", "yes", "on")


def _max_schemes() -> int:
    """Top 4–6 schemes only (override with JAN_SAMPARK_MAX_SCHEMES, still clamped 4–6)."""
    try:
        raw = int(os.environ.get("JAN_SAMPARK_MAX_SCHEMES", "6"))
    except ValueError:
        raw = 6
    return max(4, min(6, raw))


def _max_portals() -> int:
    try:
        return max(4, min(50, int(os.environ.get("JAN_SAMPARK_MAX_PORTALS", "16"))))
    except ValueError:
        return 16


def _max_resources() -> int:
    """Top NGOs to return (default 6, aligned with schemes; clamp 4–12)."""
    try:
        raw = int(os.environ.get("JAN_SAMPARK_MAX_RESOURCES", "6"))
    except ValueError:
        raw = 6
    return max(4, min(12, raw))

# Classifier label (training / keywords) → internal routing key (UI + category rules)
CLASSIFIER_TO_INTERNAL: dict[str, str] = {
    "scheme_agriculture": "agriculture_support",
    "scheme_healthcare": "healthcare_support",
    "scheme_education": "education_support",
    "scheme_housing": "housing_support",
    "scheme_business": "business_support",
    "complaint_electricity": "water_and_basic_services",
    "complaint_water": "water_and_basic_services",
    "info_general": "general_assistance",
}

CATEGORY_BY_INTENT: dict[str, tuple[str, ...]] = {
    "healthcare_support": ("Healthcare",),
    "agriculture_support": ("Agriculture",),
    "housing_support": ("Housing",),
    "education_support": ("Education", "Healthcare", "Business"),
    "business_support": ("Business", "Housing"),
    "water_and_basic_services": ("Housing", "Government"),
    "general_assistance": (),
}

# When CSV `intents` does not match the classifier, fall back to these categories only (no cross-intent leakage).
INTENT_PRIMARY_CATEGORIES: dict[str, tuple[str, ...]] = {
    "education_support": ("Education",),
    "healthcare_support": ("Healthcare",),
    "agriculture_support": ("Agriculture",),
    "housing_support": ("Housing",),
    "business_support": ("Business",),
    "water_and_basic_services": ("Government", "Housing"),
    "general_assistance": (),
}

OCCUPATION_CATEGORIES: dict[str, tuple[str, ...]] = {
    "farmer": ("Agriculture",),
    "student": ("Business", "Healthcare", "Education"),
    "self_employed": ("Business",),
    "salaried": ("Housing", "Healthcare"),
    "unemployed": ("Housing", "Healthcare"),
    "housewife": ("Healthcare", "Housing"),
    "business_owner": ("Business",),
    "retired": ("Healthcare", "Housing"),
    "daily_wage_worker": ("Housing", "Healthcare"),
    "other": (),
}

# --- Fallback rows if CSV empty (tags used only for scoring) ---

_FALLBACK_SCHEMES: list[dict[str, Any]] = [
    {
        "id": 1,
        "name": "PM Kisan Samman Nidhi",
        "benefit": "₹6,000 / year",
        "details": "₹500/month direct benefit transfer to farmers",
        "deadline": "Ongoing",
        "deadlineColor": "#10B981",
        "category": "Agriculture",
        "description": "Financial support to landholding farmers.",
        "ministry": "Ministry of Agriculture",
        "tags": ("farmer", "agriculture", "kisan", "किसान"),
        "applyUrl": "https://pmkisan.gov.in",
        "min_age": None,
        "max_age": None,
        "states": [],
        "genders": [],
        "category_filter": [],
        "bpl_required": "",
        "occupations": [],
        "intents": ["scheme_agriculture", "agriculture_support"],
    },
    {
        "id": 3,
        "name": "Ayushman Bharat",
        "benefit": "₹5 Lakh health cover",
        "details": "Cashless treatment at empanelled hospitals",
        "deadline": "Ongoing",
        "deadlineColor": "#10B981",
        "category": "Healthcare",
        "description": "Health coverage for hospitalization.",
        "ministry": "Ministry of Health",
        "tags": ("health", "hospital", "ayushman", "स्वास्थ्य"),
        "applyUrl": "https://pmjay.gov.in",
        "min_age": None,
        "max_age": None,
        "states": [],
        "genders": [],
        "category_filter": [],
        "bpl_required": "",
        "occupations": [],
        "intents": ["scheme_healthcare", "healthcare_support"],
    },
]

_FALLBACK_RESOURCES: list[dict[str, Any]] = [
    {
        "id": 1,
        "name": "Jan Seva Foundation",
        "specialty": "Social Welfare & Legal Aid",
        "phone": "+91 87654 32109",
        "website": "https://jansevainfo.org",
        "location": "Pan India",
        "description": "Scheme enrollment support",
        "tags": ("legal", "general", "social"),
        "states": [],
        "intents": ["info_general", "general_assistance"],
        "scheme_categories": ["Government"],
    },
]

_FALLBACK_PORTALS: list[dict[str, Any]] = [
    {
        "id": 1,
        "name": "India Government Web Directory",
        "description": "National portal for schemes and services.",
        "url": "https://www.india.gov.in",
        "ministry": "DIT",
        "category": "Government",
        "tags": ("general",),
        "states": [],
        "intents": ["info_general", "general_assistance"],
    },
]


def _tokens(text: str) -> set[str]:
    return set(re.findall(r"[\w\u0900-\u097F]+", text.lower()))


def _normalize_classifier_label(label: str) -> str:
    return CLASSIFIER_TO_INTERNAL.get(label.strip(), "general_assistance")


def _categories_for_profile(profile: dict[str, Any], internal_intent: str) -> set[str]:
    cats: set[str] = set(CATEGORY_BY_INTENT.get(internal_intent, ()))
    occ = str(profile.get("occupation") or "")
    cats.update(OCCUPATION_CATEGORIES.get(occ, ()))
    if not cats:
        cats = {"Agriculture", "Healthcare", "Housing", "Education", "Business", "Government"}
    return cats


def _profile_gender_key(profile: dict[str, Any]) -> str:
    g = str(profile.get("gender") or "").strip().lower()
    if g == "male":
        return "male"
    if g == "female":
        return "female"
    if g == "other":
        return "other"
    return g


def _row_eligible(
    row: dict[str, Any],
    profile: dict[str, Any],
    *,
    ignore_category_filter: bool = False,
    ignore_occupations: bool = False,
    ignore_state: bool = False,
) -> bool:
    age = int(profile.get("age") or 0)
    min_a = row.get("min_age")
    max_a = row.get("max_age")
    if min_a is not None and age > 0 and age < min_a:
        return False
    if max_a is not None and age > 0 and age > max_a:
        return False

    states: list[str] = row.get("states") or []
    if not ignore_state and states:
        st = str(profile.get("state") or "").strip().lower()
        allowed = states
        if "all" not in allowed and st and st not in allowed:
            return False

    genders: list[str] = row.get("genders") or []
    if genders:
        pg = _profile_gender_key(profile)
        if pg and pg not in genders and "any" not in genders:
            return False

    if not ignore_category_filter:
        cf: list[str] = row.get("category_filter") or []
        if cf:
            pc = str(profile.get("category") or "").strip().upper()
            if pc and pc not in cf:
                return False

    bpl_r = str(row.get("bpl_required") or "").lower()
    if bpl_r in ("yes", "y", "true", "1"):
        bpl = str(profile.get("bplStatus") or "").lower()
        if bpl not in ("yes", "y", "true", "1", "bpl"):
            return False

    if not ignore_occupations:
        occ_req: list[str] = row.get("occupations") or []
        if occ_req:
            po = str(profile.get("occupation") or "").strip()
            if po and po not in occ_req:
                return False

    return True


def _intent_match_score(row_intents: list[str], raw_label: str, internal: str) -> int:
    raw_l = raw_label.lower()
    internal_l = internal.lower()
    score = 0
    for x in row_intents:
        xl = x.lower()
        if xl == raw_l or xl == internal_l:
            score += 4
        elif raw_l in xl or xl in raw_l:
            score += 2
    return score


def _scheme_intent_aligned(s: dict[str, Any], raw_label: str, internal: str) -> bool:
    """True if scheme row is tagged for this detected intent (CSV `intents` column)."""
    if internal == "general_assistance":
        return True
    return _intent_match_score(s.get("intents") or [], raw_label, internal) > 0


def _scheme_score(
    s: dict[str, Any],
    tokens: set[str],
    categories: set[str],
    raw_label: str,
    internal: str,
) -> int:
    score = 0
    cat = str(s.get("category") or "")
    if cat in categories:
        score += 3
    stags = set(x.lower() for x in s.get("tags", ()))
    score += len(tokens & stags)
    # Strong boost so intent from classifier clearly reshapes ordering vs generic text overlap
    score += _intent_match_score(s.get("intents") or [], raw_label, internal) * 2
    return score


def _in_primary_category(s: dict[str, Any], primary: tuple[str, ...]) -> bool:
    return str(s.get("category") or "").strip() in primary


def _pick_schemes(
    schemes: list[dict[str, Any]],
    profile: dict[str, Any],
    internal: str,
    raw_label: str,
    free_text: str,
) -> list[dict[str, Any]]:
    tokens = _tokens(free_text)
    categories = _categories_for_profile(profile, internal)

    def eligible_list() -> list[dict[str, Any]]:
        return [s for s in schemes if _row_eligible(s, profile)]

    pool: list[dict[str, Any]] = []

    if internal == "general_assistance":
        pool = eligible_list()
        if not pool:
            pool = list(schemes)
    else:
        primary = INTENT_PRIMARY_CATEGORIES.get(internal, ())

        # 1) Eligible + CSV `intents` matches this detection (strict).
        aligned = [s for s in eligible_list() if _scheme_intent_aligned(s, raw_label, internal)]
        if aligned:
            pool = aligned
        elif primary:
            # 2) Same sector only: primary category + strict eligibility.
            pool = [s for s in eligible_list() if _in_primary_category(s, primary)]

        if not pool and primary:
            # 3) Same sector, relax caste/occupation rules (still age, gender, BPL, state).
            pool = [
                s
                for s in schemes
                if _in_primary_category(s, primary)
                and _row_eligible(
                    s,
                    profile,
                    ignore_category_filter=True,
                    ignore_occupations=True,
                )
            ]

        if not pool and primary:
            # 4) Same sector only — ignore state filter (e.g. show national + other-state rows).
            pool = [
                s
                for s in schemes
                if _in_primary_category(s, primary)
                and _row_eligible(
                    s,
                    profile,
                    ignore_category_filter=True,
                    ignore_occupations=True,
                    ignore_state=True,
                )
            ]

        if not pool and primary:
            # 5) Last resort within sector: every row in primary categories (never cross-intent).
            pool = [s for s in schemes if _in_primary_category(s, primary)]

        if not pool:
            # Unknown intent mapping — empty rather than wrong ministry.
            pool = []

    pool.sort(
        key=lambda s: _scheme_score(s, tokens, categories, raw_label, internal),
        reverse=True,
    )
    top = pool[: _max_schemes()]
    out: list[dict[str, Any]] = []
    for s in top:
        item = {k: v for k, v in s.items() if k not in ("tags", "states", "intents", "genders", "category_filter", "bpl_required", "occupations", "min_age", "max_age")}
        if item.get("applyUrl") is None:
            item.pop("applyUrl", None)
        out.append(item)
    return out


def _portal_score(
    p: dict[str, Any],
    profile: dict[str, Any],
    tokens: set[str],
    categories: set[str],
    raw_label: str,
    internal: str,
) -> int:
    score = 0
    cat = str(p.get("category") or "")
    if cat and cat in categories:
        score += 2
    pt = set(x.lower() for x in p.get("tags", ()))
    score += len(tokens & pt)
    score += _intent_match_score(p.get("intents") or [], raw_label, internal) * 2
    states: list[str] = p.get("states") or []
    if states:
        st = str(profile.get("state") or "").strip().lower()
        if st and st in states:
            score += 3
    elif not states:
        score += 1
    return score


def _pick_portals(
    portals: list[dict[str, Any]],
    profile: dict[str, Any],
    internal: str,
    raw_label: str,
    free_text: str,
) -> list[dict[str, Any]]:
    tokens = _tokens(free_text)
    categories = _categories_for_profile(profile, internal)
    ranked = sorted(
        portals,
        key=lambda p: _portal_score(p, profile, tokens, categories, raw_label, internal),
        reverse=True,
    )
    top = ranked[: _max_portals()]
    return [
        {
            "id": p["id"],
            "name": p["name"],
            "description": p["description"],
            "url": p["url"],
            "ministry": p.get("ministry") or "",
            "category": p.get("category") or "",
        }
        for p in top
    ]


def _ngo_score(
    n: dict[str, Any],
    profile: dict[str, Any],
    tokens: set[str],
    internal: str,
    raw_label: str,
    categories: set[str],
) -> int:
    score = 0
    loc = str(n.get("location") or "")
    state = str(profile.get("state") or "")
    states_row: list[str] = n.get("states") or []
    if states_row:
        if state.lower() in states_row:
            score += 4
    elif loc.lower() != "pan india" and state and state.lower() in loc.lower():
        score += 2
    elif loc.lower() == "pan india":
        score += 1
    nt = set(x.lower() for x in n.get("tags", ()))
    score += len(tokens & nt)
    score += _intent_match_score(n.get("intents") or [], raw_label, internal) * 2
    row_cats = set(n.get("scheme_categories") or [])
    score += len(row_cats & categories) * 2
    if internal == "healthcare_support" and "health" in nt:
        score += 2
    if internal == "agriculture_support" and "agriculture" in nt:
        score += 2
    if "Healthcare" in categories and "health" in nt:
        score += 1
    if "Agriculture" in categories and "agriculture" in nt:
        score += 1
    return score


def _resource_intent_aligned(n: dict[str, Any], raw_label: str, internal: str) -> bool:
    if internal == "general_assistance":
        return True
    return _intent_match_score(n.get("intents") or [], raw_label, internal) > 0


def _resource_in_primary_sector(n: dict[str, Any], primary: tuple[str, ...]) -> bool:
    sc = n.get("scheme_categories") or []
    return bool(primary) and any(c in primary for c in sc)


def _resource_row_eligible(n: dict[str, Any], profile: dict[str, Any], *, ignore_state: bool = False) -> bool:
    if ignore_state:
        return True
    states_row: list[str] = n.get("states") or []
    if not states_row:
        return True
    st = str(profile.get("state") or "").strip().lower()
    if not st:
        return True
    if "all" in states_row:
        return True
    return st in states_row


def _pick_resources(
    resources: list[dict[str, Any]],
    profile: dict[str, Any],
    internal: str,
    raw_label: str,
    free_text: str,
) -> list[dict[str, Any]]:
    tokens = _tokens(free_text)
    categories = _categories_for_profile(profile, internal)

    def eligible_list() -> list[dict[str, Any]]:
        return [n for n in resources if _resource_row_eligible(n, profile)]

    pool: list[dict[str, Any]] = []

    if internal == "general_assistance":
        pool = eligible_list()
        if not pool:
            pool = list(resources)
    else:
        primary = INTENT_PRIMARY_CATEGORIES.get(internal, ())

        aligned = [n for n in eligible_list() if _resource_intent_aligned(n, raw_label, internal)]
        if aligned:
            pool = list(aligned)
            # Sparse NGO data: top up with same-sector rows (still no cross-intent NGOs).
            cap = _max_resources()
            if len(pool) < cap and primary:
                seen = {n["id"] for n in pool}
                extras = [
                    n
                    for n in eligible_list()
                    if n["id"] not in seen and _resource_in_primary_sector(n, primary)
                ]
                extras.sort(
                    key=lambda n: _ngo_score(n, profile, tokens, internal, raw_label, categories),
                    reverse=True,
                )
                pool.extend(extras[: cap - len(pool)])
        elif primary:
            pool = [n for n in eligible_list() if _resource_in_primary_sector(n, primary)]

        if not pool and primary:
            pool = [
                n
                for n in resources
                if _resource_in_primary_sector(n, primary) and _resource_row_eligible(n, profile, ignore_state=True)
            ]

        if not pool and primary:
            pool = [n for n in resources if _resource_in_primary_sector(n, primary)]

        if not pool:
            pool = []

    pool.sort(
        key=lambda n: _ngo_score(n, profile, tokens, internal, raw_label, categories),
        reverse=True,
    )
    top = pool[: _max_resources()]
    strip = ("tags", "states", "intents", "scheme_categories")
    return [{k: v for k, v in n.items() if k not in strip} for n in top]


def _intent_display(intent: str, language: str) -> str:
    labels = {
        "en": {
            "healthcare_support": "Healthcare & insurance",
            "agriculture_support": "Agriculture & farming",
            "housing_support": "Housing & shelter",
            "education_support": "Education & scholarships",
            "business_support": "Business & enterprise",
            "water_and_basic_services": "Water & civic services",
            "general_assistance": "General scheme discovery",
        },
        "hi": {
            "healthcare_support": "स्वास्थ्य व बीमा",
            "agriculture_support": "कृषि व खेती",
            "housing_support": "आवास व मकान",
            "education_support": "शिक्षा व छात्रवृत्ति",
            "business_support": "व्यवसाय व उद्यम",
            "water_and_basic_services": "पानी व नागरिक सेवाएँ",
            "general_assistance": "सामान्य योजना सुझाव",
        },
    }
    lang = "hi" if language == "hi" else "en"
    return labels[lang].get(intent, labels[lang]["general_assistance"])


def run_analysis(profile: dict[str, Any], language: str) -> dict[str, Any]:
    if _env_truthy("JAN_SAMPARK_RELOAD_DATA"):
        reload_catalog()

    help_text = str(profile.get("helpDescription") or "")
    occupation_txt = str(profile.get("occupation") or "")
    combined = f"{help_text}\n{occupation_txt}".strip() or help_text or "general information"

    clf = get_intent_classifier()
    raw_label, confidence = clf.predict(combined)
    internal = _normalize_classifier_label(raw_label)
    info = clf.get_intent_info(raw_label)

    cat = get_catalog()
    schemes_src = cat["schemes"] or _FALLBACK_SCHEMES
    portals_src = cat["portals"] or _FALLBACK_PORTALS
    resources_src = cat["resources"] or _FALLBACK_RESOURCES

    schemes = _pick_schemes(schemes_src, profile, internal, raw_label, combined)
    portals = _pick_portals(portals_src, profile, internal, raw_label, combined)
    ngos = _pick_resources(resources_src, profile, internal, raw_label, combined)

    return {
        "intent": {
            "label": _intent_display(internal, language),
            "confidence": round(float(confidence), 2),
            "details": {
                "key": internal,
                "classifier_label": raw_label,
                "department": info.get("department", ""),
                "portal_link": info.get("portal_link", ""),
                "helpline": info.get("helpline", ""),
            },
        },
        "schemes": schemes,
        "portals": portals,
        "ngos": ngos,
    }
