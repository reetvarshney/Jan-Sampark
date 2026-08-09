"""
Regenerate data/schemes.csv with ~480 personalised, state-aware rows.

Run from repo root: python scripts/generate_schemes_dataset.py
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "schemes.csv"

# Lowercase — must match profile state after .lower() (see datasets_csv / eligibility_engine)
STATES_LC = [
    "andhra pradesh",
    "arunachal pradesh",
    "assam",
    "bihar",
    "chhattisgarh",
    "goa",
    "gujarat",
    "haryana",
    "himachal pradesh",
    "jharkhand",
    "karnataka",
    "kerala",
    "madhya pradesh",
    "maharashtra",
    "manipur",
    "meghalaya",
    "mizoram",
    "nagaland",
    "odisha",
    "punjab",
    "rajasthan",
    "sikkim",
    "tamil nadu",
    "telangana",
    "tripura",
    "uttar pradesh",
    "uttarakhand",
    "west bengal",
    "andaman & nicobar islands",
    "chandigarh",
    "dadra & nagar haveli & daman & diu",
    "delhi",
    "jammu & kashmir",
    "ladakh",
    "lakshadweep",
    "puducherry",
]

def title_state(lc: str) -> str:
    """Title-case state/UT name from lowercase slug."""
    return lc.title()
DEADLINE_COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4"]

MINISTRIES = {
    "Agriculture": "Ministry of Agriculture & Farmers Welfare",
    "Healthcare": "Ministry of Health & Family Welfare",
    "Housing": "Ministry of Housing & Urban Affairs",
    "Education": "Ministry of Education",
    "Business": "Ministry of MSME",
    "Government": "Ministry of Social Justice & Empowerment",
}


def esc(s: str) -> str:
    return (s or "").replace("\n", " ").strip()


def central_templates(rng: random.Random) -> list[dict]:
    """National schemes — empty states = all-India eligibility."""
    rows: list[dict] = []
    base = [
        ("PM-KISAN (National)", "Agriculture", "₹6000/year", "Income support for landholding farmers.", "farmer,agriculture,kisan,pm kisan,खेती", "scheme_agriculture,agriculture_support"),
        ("Soil Health Card (National)", "Agriculture", "Free testing", "Soil analysis and crop recommendations.", "soil,crop,farmer,किसान", "scheme_agriculture,agriculture_support"),
        ("Kisan Credit Card (National)", "Agriculture", "Credit up to ₹3L", "Short-term credit for crop and allied activities.", "credit,farmer,kcc,loan", "scheme_agriculture,agriculture_support"),
        ("National Food Security Mission", "Agriculture", "Inputs subsidy", "Productivity enhancement for rice/wheat/pulses.", "food,grain,farmer", "scheme_agriculture,agriculture_support"),
        ("PMFBY (National)", "Agriculture", "Crop insurance", "Pradhan Mantri Fasal Bima Yojana premium support.", "crop,insurance,farmer,bima", "scheme_agriculture,agriculture_support"),
        ("Ayushman Bharat PM-JAY", "Healthcare", "₹5L cover", "Cashless secondary/tertiary care for eligible families.", "health,ayushman,hospital,insurance,स्वास्थ्य", "scheme_healthcare,healthcare_support"),
        ("PM-JAY (BPL families)", "Healthcare", "₹5L cover", "Hospitalisation cover for BPL/SEC list families.", "bpl,health,pmjay", "scheme_healthcare,healthcare_support"),
        ("Janani Suraksha Yojana", "Healthcare", "Cash assistance", "Maternal health incentive for institutional delivery.", "mother,women,pregnancy,health", "scheme_healthcare,healthcare_support"),
        ("National TB Elimination", "Healthcare", "Free drugs", "Ni-kshay support and nutritional aid.", "tb,health,treatment", "scheme_healthcare,healthcare_support"),
        ("PM National Dialysis", "Healthcare", "Free sessions", "Dialysis access at district hospitals.", "kidney,dialysis,health", "scheme_healthcare,healthcare_support"),
        ("Pradhan Mantri Awas Yojana – Urban", "Housing", "Interest subsidy", "CLSS for EWS/LIG/MIG in urban areas.", "house,home,awas,loan,घर", "scheme_housing,housing_support"),
        ("Pradhan Mantri Awas Yojana – Gramin", "Housing", "Pucca house", "Rural housing assistance for eligible households.", "rural,house,pmay,आवास", "scheme_housing,housing_support"),
        ("Credit Linked Subsidy (PMAY)", "Housing", "Subsidy on interest", "Home loan interest subsidy for eligible income slabs.", "housing,subsidy,loan", "scheme_housing,housing_support"),
        ("National Scholarship Portal (Merit)", "Education", "Scholarship", "Merit-cum-means and central sector scholarships.", "scholarship,student,college", "scheme_education,education_support"),
        ("Post-Matric Scholarship (SC)", "Education", "Tuition + maintenance", "Central assistance for SC students.", "sc,scholarship,student", "scheme_education,education_support"),
        ("Post-Matric Scholarship (OBC)", "Education", "Financial aid", "Central OBC post-matric scholarship.", "obc,scholarship,student", "scheme_education,education_support"),
        ("National Means Merit Scholarship", "Education", "₹12,000/year", "For class 9–12 bright students from low-income families.", "student,school,nmms", "scheme_education,education_support"),
        ("PM YASASVI (OBC/EWS)", "Education", "Pre-matric aid", "Pre-matric scholarship for OBC/EWS students.", "obc,ews,student,school", "scheme_education,education_support"),
        ("Skill India – PMKVY", "Education", "Free training + reward", "Short-term skill training with certification.", "skill,training,job", "scheme_education,education_support"),
        ("Stand Up India", "Business", "₹10L–1Cr loan", "Bank credit for SC/ST and women entrepreneurs.", "business,loan,women,sc,st", "scheme_business,business_support"),
        ("PM SVANidhi (Street vendors)", "Business", "₹10K loan", "Collateral-free working capital for street vendors.", "vendor,business,loan,street", "scheme_business,business_support"),
        ("MUDRA Loan (Shishu)", "Business", "Up to ₹50K", "Micro enterprise finance without collateral.", "mudra,business,loan", "scheme_business,business_support"),
        ("PM Formalisation of Micro Food Enterprises", "Business", "Credit-linked grant", "Upgrading micro food processing units.", "food,business,processing", "scheme_business,business_support"),
        ("National Career Service", "Government", "Job matching", "Registration, counselling, skill courses.", "job,employment,registration", "info_general,general_assistance"),
        ("PM Garib Kalyan Anna Yojana", "Government", "Free/subsidised foodgrain", "Additional food security for eligible ration card holders.", "ration,food,bpl,pds", "info_general,general_assistance"),
        ("National Social Assistance (Pension)", "Government", "Monthly pension", "Old age, widow, disability pensions for BPL.", "pension,senior,widow,bpl", "info_general,general_assistance"),
        ("Sukanya Samriddhi Yojana", "Government", "Small savings", "Girl child long-term deposit scheme with tax benefit.", "girl,women,child,savings", "scheme_education,education_support"),
        ("Beti Bachao Beti Padhao", "Government", "Conditional grants", "District-level incentives for girl child welfare.", "girl,women,education", "scheme_education,education_support"),
        ("PM Matru Vandana", "Healthcare", "₹5000 cash", "Maternity benefit for first pregnancy (conditional).", "mother,women,pregnancy", "scheme_healthcare,healthcare_support"),
        ("Rashtriya Swasthya Bima (legacy porting)", "Healthcare", "Insurance cover", "Transition support for older RSBY beneficiaries.", "health,insurance,rsby", "scheme_healthcare,healthcare_support"),
        ("National Digital Health Mission", "Healthcare", "ABHA ID", "Digital health records and teleconsult linkage.", "health,digital,abha", "scheme_healthcare,healthcare_support"),
        ("PM POSHAN (Mid-Day Meal)", "Education", "Hot cooked meal", "Nutrition support in government schools.", "school,meal,child,student", "scheme_education,education_support"),
        ("Samagra Shiksha", "Education", "Infrastructure + TLM", "Holistic school education improvement.", "school,education,teacher", "scheme_education,education_support"),
        ("National Apprenticeship", "Education", "Stipend training", "On-the-job training with stipend for youth.", "apprentice,student,job", "scheme_education,education_support"),
        ("PM EGSK (Employment generation)", "Business", "Subsidy for units", "Micro-enterprise setup support in rural areas.", "rural,business,self employed", "scheme_business,business_support"),
        ("National Horticulture Mission", "Agriculture", "Area expansion aid", "Horticulture crop development and cold chain.", "horticulture,farmer,crop", "scheme_agriculture,agriculture_support"),
        ("Gobar-Dhan / Waste to Wealth", "Agriculture", "Biogas support", "Organic farming and waste management incentives.", "biogas,farmer,waste", "scheme_agriculture,agriculture_support"),
        ("PM Formalisation – ODOP", "Business", "Branding grant", "One District One Product marketing support.", "odop,business,export", "scheme_business,business_support"),
        ("Credit Guarantee Fund for MSE", "Business", "Collateral waiver", "CGTMSE guarantee for micro/small loans.", "loan,business,cgtmse", "scheme_business,business_support"),
        ("National Urban Livelihoods", "Government", "SHG credit", "Urban poor self-employment and skill training.", "urban,poor,self employed", "info_general,general_assistance"),
        ("Deen Dayal Antyodaya", "Government", "Skill + credit", "Rural and urban livelihood missions convergence.", "livelihood,skill,poor", "info_general,general_assistance"),
        ("PM Vishwakarma", "Business", "Toolkit + loan", "Traditional artisans and craftspeople support.", "artisan,toolkit,business", "scheme_business,business_support"),
        ("National SC/ST Hub", "Business", "Vendor development", "Market linkages for SC/ST entrepreneurs.", "sc,st,business,enterprise", "scheme_business,business_support"),
        ("TRIFED / Van Dhan", "Agriculture", "MSP for MFP", "Minor forest produce value addition for tribals.", "tribal,forest,farmer", "scheme_agriculture,agriculture_support"),
        ("National Livestock Mission", "Agriculture", "Breeding + fodder", "Entrepreneurship in animal husbandry.", "cattle,dairy,farmer", "scheme_agriculture,agriculture_support"),
        ("Rashtriya Gokul Mission", "Agriculture", "Indigenous breeds", "Cattle breed improvement and milk productivity.", "cow,dairy,farmer", "scheme_agriculture,agriculture_support"),
        ("PM Matsya Sampada", "Agriculture", "Aquaculture infra", "Fisheries and aquaculture infrastructure.", "fish,fisheries,aqua", "scheme_agriculture,agriculture_support"),
        ("Jal Jeevan Mission (tap water)", "Government", "Har Ghar Jal", "Functional household tap connections.", "water,tap,jal,पानी", "complaint_water,water_and_basic_services"),
    ]

    for i, (name, cat, benefit, desc, tags, intents) in enumerate(base):
        rid = i + 1
        color = DEADLINE_COLORS[rng.randint(0, len(DEADLINE_COLORS) - 1)]
        row = {
            "id": str(rid),
            "name": name,
            "benefit": benefit,
            "details": "Apply via state nodal portal or CSC; keep Aadhaar and bank details ready.",
            "deadline": "Ongoing",
            "deadline_color": color,
            "category": cat,
            "description": desc,
            "ministry": MINISTRIES.get(cat, "Government of India"),
            "tags": tags,
            "is_active": "1",
            "min_age": "",
            "max_age": "",
            "states": "",
            "genders": "",
            "category_filter": "",
            "bpl_required": "",
            "occupations": "",
            "intents": intents,
            "apply_url": "https://www.india.gov.in",
        }
        # Personalisation tags on subset
        if "BPL" in name or "bpl" in tags or "PM-JAY (BPL" in name:
            row["bpl_required"] = "yes"
        if "Post-Matric Scholarship (SC)" in name or name == "National SC/ST Hub":
            row["category_filter"] = "SC/ST"
        if "OBC" in name or "YASASVI" in name or "Post-Matric Scholarship (OBC)" in name:
            row["category_filter"] = "OBC"
        if "women" in tags or "girl" in tags or "Janani" in name or "Matru" in name or "Sukanya" in name:
            if rng.random() < 0.6:
                row["genders"] = "female"
        if "student" in tags or "school" in tags or "scholarship" in tags:
            if "Means Merit" in name or "YASASVI" in name or "Post-Matric" in name:
                row["min_age"] = "14"
                row["max_age"] = "35"
            elif "NMMS" in name:
                row["min_age"] = "13"
                row["max_age"] = "18"
        if "farmer" in tags or "kisan" in tags or "crop" in tags:
            row["occupations"] = "farmer"
        if "Street vendors" in name:
            row["occupations"] = "self_employed"
        rows.append(row)

    extra_defs = [
        ("PM Ujjwala Yojana", "Government", "LPG connection", "Clean cooking fuel subsidy for eligible women.", "lpg,women,cooking,ujjwala", "info_general,general_assistance", {"genders": "female", "bpl_required": "yes"}),
        ("National Family Benefit", "Government", "₹20,000 lump sum", "On death of primary breadwinner (BPL).", "death,bpl,family", "info_general,general_assistance", {"bpl_required": "yes"}),
        ("SCSP Central Assistance", "Government", "SCSP grants", "Scheduled Caste Sub Plan tied projects.", "sc,welfare,social", "info_general,general_assistance", {"category_filter": "SC/ST"}),
        ("NSTFDC Term Loan", "Business", "Tribal enterprise loan", "Finance for ST-owned enterprises.", "st,loan,tribal,business", "scheme_business,business_support", {"category_filter": "SC/ST"}),
        ("Pre-Matric Scholarship (SC)", "Education", "Classes 9–10", "Maintenance for SC students.", "sc,student,school", "scheme_education,education_support", {"category_filter": "SC/ST", "occupations": "student", "min_age": "14", "max_age": "18"}),
        ("National Fellowship (SC)", "Education", "PhD support", "Research fellowship for SC scholars.", "sc,phd,research", "scheme_education,education_support", {"category_filter": "SC/ST", "occupations": "student"}),
        ("Free Coaching (SC/ST)", "Education", "Competitive exams", "Residential coaching support.", "sc,st,exam,coaching", "scheme_education,education_support", {"category_filter": "SC/ST", "occupations": "student"}),
        ("PM DAKSH", "Education", "Skill + stipend", "Skill training for marginalised groups.", "skill,job,training", "scheme_education,education_support", {"occupations": "unemployed"}),
        ("Central Sector Scholarship (General)", "Education", "Merit ₹20k", "Merit scholarship for General category UG students.", "general,merit,scholarship,student", "scheme_education,education_support", {"category_filter": "GENERAL", "occupations": "student"}),
        ("Income Tax Rebate (General salaried)", "Government", "Section 87A", "Rebate for salaried taxpayers under threshold.", "tax,salary,rebate", "info_general,general_assistance", {"category_filter": "GENERAL", "occupations": "salaried"}),
        ("General Category Housing CLSS", "Housing", "CLSS General", "Interest subsidy bucket for general category MIG.", "housing,loan,general,mig", "scheme_housing,housing_support", {"category_filter": "GENERAL"}),
    ]
    nid = len(rows) + 1
    for name, cat, benefit, desc, tags, intents, extra in extra_defs:
        r = {
            "id": str(nid),
            "name": name,
            "benefit": benefit,
            "details": "Apply through district welfare / nodal department.",
            "deadline": "Ongoing",
            "deadline_color": DEADLINE_COLORS[rng.randint(0, len(DEADLINE_COLORS) - 1)],
            "category": cat,
            "description": desc,
            "ministry": MINISTRIES.get(cat, "Government of India"),
            "tags": tags,
            "is_active": "1",
            "min_age": extra.get("min_age", ""),
            "max_age": extra.get("max_age", ""),
            "states": "",
            "genders": extra.get("genders", ""),
            "category_filter": extra.get("category_filter", ""),
            "bpl_required": extra.get("bpl_required", ""),
            "occupations": extra.get("occupations", ""),
            "intents": intents,
            "apply_url": "https://www.india.gov.in",
        }
        rows.append(r)
        nid += 1

    return rows


def state_scheme_templates(state_lc: str, rng: random.Random) -> list[dict]:
    """12 schemes tied to one state (lowercase state in `states` column)."""
    st_title = title_state(state_lc)
    templates = [
        ("Krishi Samridhi", "Agriculture", "Input subsidy", f"State crop diversification and input support in {st_title}.", "farmer,crop,state,kisan", "scheme_agriculture,agriculture_support", {}),
        ("Mukhyamantri Kisan Protsahan", "Agriculture", "Cash incentive", f"Additional farmer incentive scheme for {st_title}.", "farmer,incentive,kisan", "scheme_agriculture,agriculture_support", {"occupations": "farmer"}),
        ("State Horticulture Mission", "Agriculture", "Planting material", f"Fruit/veg development programme in {st_title}.", "horticulture,farmer,garden", "scheme_agriculture,agriculture_support", {}),
        ("Chief Minister Arogya", "Healthcare", "Cashless care", f"State health insurance umbrella in {st_title}.", "health,hospital,insurance,state", "scheme_healthcare,healthcare_support", {}),
        ("State TB Support", "Healthcare", "Nutrition kit", f"Additional TB patient support in {st_title}.", "tb,health,nutrition", "scheme_healthcare,healthcare_support", {"bpl_required": "yes"}),
        ("Mukhyamantri Awas", "Housing", "State top-up", f"State housing assistance aligned with PMAY in {st_title}.", "house,awas,rural,urban", "scheme_housing,housing_support", {}),
        ("Urban Affordable Rent", "Housing", "Rental support", f"Rental voucher pilot in select {st_title} cities.", "rent,urban,house", "scheme_housing,housing_support", {"occupations": "daily_wage_worker"}),
        ("Merit Scholarship (State)", "Education", "₹10k–50k", f"Merit scholarship for {st_title} domicile students.", "scholarship,student,merit", "scheme_education,education_support", {"occupations": "student"}),
        ("Fee Reimbursement (OBC)", "Education", "Fee refund", f"Professional course fee reimbursement for OBC in {st_title}.", "obc,student,college", "scheme_education,education_support", {"category_filter": "OBC", "occupations": "student"}),
        ("Women Entrepreneur Fund", "Business", "Seed capital", f"Women-led MSME seed fund in {st_title}.", "women,business,startup", "scheme_business,business_support", {"genders": "female", "occupations": "business_owner"}),
        ("Antyodaya Pension (State)", "Government", "₹1000–2000/mo", f"State pension top-up for BPL elderly in {st_title}.", "pension,senior,bpl", "info_general,general_assistance", {"bpl_required": "yes", "occupations": "retired", "min_age": "60", "max_age": "120"}),
        ("Labour Card Benefits", "Government", "Skill + insurance", f"Registered construction workers’ welfare in {st_title}.", "labour,worker,construction", "info_general,general_assistance", {"occupations": "daily_wage_worker"}),
    ]
    out = []
    for i, (short, cat, benefit, desc, tags, intents, extra) in enumerate(templates):
        name = f"{st_title} - {short}"
        r = {
            "id": "",  # filled later globally
            "name": name,
            "benefit": benefit,
            "details": f"Apply via {st_title} e-District / department portal.",
            "deadline": rng.choice(["Ongoing", "31 Mar yearly", "30 Sep yearly", "Rolling"]),
            "deadline_color": DEADLINE_COLORS[rng.randint(0, len(DEADLINE_COLORS) - 1)],
            "category": cat,
            "description": desc,
            "ministry": f"Government of {st_title}",
            "tags": f"{tags},{state_lc.replace(' ', ',')}",
            "is_active": "1",
            "min_age": extra.get("min_age", ""),
            "max_age": extra.get("max_age", ""),
            "states": state_lc,
            "genders": extra.get("genders", ""),
            "category_filter": extra.get("category_filter", ""),
            "bpl_required": extra.get("bpl_required", ""),
            "occupations": extra.get("occupations", ""),
            "intents": intents,
            "apply_url": "https://www.india.gov.in",
        }
        # Randomly add SC/ST only schemes in some states
        if i == 2 and rng.random() < 0.4:
            r["category_filter"] = "SC/ST"
        if i == 0 and rng.random() < 0.25:
            r["genders"] = "female"
        out.append(r)
    return out


def main() -> None:
    rng = random.Random(42)
    rows = central_templates(rng)
    for st in STATES_LC:
        rows.extend(state_scheme_templates(st, rng))

    # Re-number ids
    for i, r in enumerate(rows, start=1):
        r["id"] = str(i)

    fieldnames = [
        "id",
        "name",
        "benefit",
        "details",
        "deadline",
        "deadline_color",
        "category",
        "description",
        "ministry",
        "tags",
        "is_active",
        "min_age",
        "max_age",
        "states",
        "genders",
        "category_filter",
        "bpl_required",
        "occupations",
        "intents",
        "apply_url",
    ]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, quoting=csv.QUOTE_MINIMAL)
        w.writeheader()
        for r in rows:
            w.writerow({k: esc(str(r.get(k, ""))) for k in fieldnames})

    print(f"Wrote {len(rows)} rows to {OUT}")


if __name__ == "__main__":
    main()
