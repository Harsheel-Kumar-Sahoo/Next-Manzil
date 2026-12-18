import argparse
import csv
import os
import re
from collections import Counter, defaultdict
from pathlib import Path

# =============================================================================
# CONFIGURATION & RULES (Edit here if JoSAA naming changes)
# =============================================================================

DATA_STATUS = "UNVERIFIED_USER_SUPPLIED"

TYPE_RULES = [
    ("IIT", lambda n: "Indian Institute of Technology" in n or "Indian Institute of Science" in n,
     'contains "Indian Institute of Technology" or "Indian Institute of Science"'),
    ("NIT", lambda n: "National Institute of Technology" in n,
     'contains "National Institute of Technology"'),
    ("IIIT", lambda n: "Indian Institute of Information Technology" in n or n.startswith("IIIT"),
     'contains "Indian Institute of Information Technology" or starts with "IIIT"'),
]

EXPECTED_SEAT_TYPES = {
    "OPEN": ("OPEN", 0),
    "EWS": ("EWS", 0),
    "OBC-NCL": ("OBC-NCL", 0),
    "SC": ("SC", 0),
    "ST": ("ST", 0),
    "OPEN (PwD)": ("OPEN", 1),
    "EWS (PwD)": ("EWS", 1),
    "OBC-NCL (PwD)": ("OBC-NCL", 1),
    "SC (PwD)": ("SC", 1),
    "ST (PwD)": ("ST", 1),
}

EXPECTED_GENDERS = {
    "Gender-Neutral": "GENDER_NEUTRAL",
    "Female-only (including Supernumerary)": "FEMALE_ONLY",
    "Female-only": "FEMALE_ONLY",
}

COLUMN_ALIASES = {
    "institute": ["Institute", "Institute Name"],
    "program": ["Academic Program Name", "Academic Program", "Program Name"],
    "quota": ["Quota"],
    "seat_type": ["Seat Type", "Category", "Seat Type / Category"],
    "gender": ["Gender"],
    "opening_rank": ["Opening Rank", "OR"],
    "closing_rank": ["Closing Rank", "CR"],
}

# Branch mapping rules evaluated in order on the program name (before brackets)
BRANCH_RULES = [
    ("DSAI", r"\b(data science and artificial intelligence|artificial intelligence and data science|artificial intelligence and data analytics|artificial intelligence and data engineering)\b",
     "Matched DSAI keywords"),
    ("MNC", r"\b(mathematics and computing|mathematics & computing|mathematics and scientific computing)\b",
     "Matched Mathematics and Computing keywords"),
    ("CSE", r"^computer science and engineering$|^computer science$|\bcomputer science and engineering\b",
     "Matched Computer Science and Engineering"),
    ("ECE", r"\b(electronics and communication engineering|electronics and electrical communication engineering|electronics engineering)\b",
     "Matched Electronics and Communication Engineering"),
    ("EE", r"\b(electrical engineering|electrical and electronics engineering)\b",
     "Matched Electrical / Electrical and Electronics Engineering"),
    ("ME", r"^mechanical engineering$|\bmechanical engineering\b",
     "Matched Mechanical Engineering"),
    ("CE", r"^civil engineering$|\bcivil engineering\b|\bcivil and infrastructure engineering\b",
     "Matched Civil Engineering"),
    ("CHE", r"^chemical engineering$|\bchemical engineering\b",
     "Matched Chemical Engineering"),
    ("EP", r"^engineering physics$|\bengineering physics\b",
     "Matched Engineering Physics"),
    ("BT", r"\b(biotechnology|bio engineering|biological sciences and bioengineering|biochemical engineering|biosciences and bioengineering)\b",
     "Matched Biotechnology / Bioengineering keywords"),
]

# Known IIT/NIT/IIIT state proposals (ALL marked PROPOSED_UNVERIFIED)
PROPOSED_STATES = {
    "Indian Institute of Technology Bhubaneswar": ("Odisha", "Bhubaneswar"),
    "Indian Institute of Technology Bombay": ("Maharashtra", "Mumbai"),
    "Indian Institute of Technology Mandi": ("Himachal Pradesh", "Mandi"),
    "Indian Institute of Technology Delhi": ("Delhi", "New Delhi"),
    "Indian Institute of Technology Indore": ("Madhya Pradesh", "Indore"),
    "Indian Institute of Technology Kharagpur": ("West Bengal", "Kharagpur"),
    "Indian Institute of Technology Hyderabad": ("Telangana", "Hyderabad"),
    "Indian Institute of Technology Jodhpur": ("Rajasthan", "Jodhpur"),
    "Indian Institute of Technology Kanpur": ("Uttar Pradesh", "Kanpur"),
    "Indian Institute of Technology Madras": ("Tamil Nadu", "Chennai"),
    "Indian Institute of Technology Gandhinagar": ("Gujarat", "Gandhinagar"),
    "Indian Institute of Technology Patna": ("Bihar", "Patna"),
    "Indian Institute of Technology Roorkee": ("Uttarakhand", "Roorkee"),
    "Indian Institute of Technology (ISM) Dhanbad": ("Jharkhand", "Dhanbad"),
    "Indian Institute of Technology Ropar": ("Punjab", "Ropar"),
    "Indian Institute of Technology (BHU) Varanasi": ("Uttar Pradesh", "Varanasi"),
    "Indian Institute of Science, Bengaluru": ("Karnataka", "Bengaluru"),
}


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

def derive_institute_type(name: str):
    for inst_type, matcher, rule_desc in TYPE_RULES:
        if matcher(name):
            doubtful = 1 if ("IIEST" in name or "Abu Dhabi" in name) else 0
            return inst_type, rule_desc, doubtful
    doubtful = 1 if ("Institute of Technology" in name or "Information" in name) else 0
    return "GFTI", "Fallback: everything not matching IIT/NIT/IIIT", doubtful


def propose_state_city(name: str):
    if name in PROPOSED_STATES:
        state, city = PROPOSED_STATES[name]
        return state, "PROPOSED_UNVERIFIED", city
    city = ""
    if "," in name:
        city = name.split(",")[-1].strip()
    return "NOT_FOUND", "NOT_FOUND", city


def parse_program(program_name_official: str):
    m = re.match(r"^(.*?)\s*\((\d+)\s*Years?,\s*(.*)\)\s*$", program_name_official.strip())
    if m:
        base_name = m.group(1).strip()
        duration = int(m.group(2))
        degree = m.group(3).strip()
    else:
        base_name = program_name_official.strip()
        duration = ""
        degree = ""
    return base_name, duration, degree


def map_branch(base_name: str, degree: str, program_name_official: str):
    low = base_name.lower().strip()
    # Avoid forcing dual-degree MBA / hybrid programs into single core branches
    if "mba" in low or "with data analytics" in low or "abu dhabi campus" in low:
        return "OTHER", "Hybrid/special/multi-campus program; kept as OTHER for review"
    if "power and automation" in low or "ic design" in low or "integrated circuit" in low:
        return "OTHER", "Specialized EE/IC variant; kept as OTHER for review"
    for branch_id, pattern, reason in BRANCH_RULES:
        if re.search(pattern, low):
            return branch_id, reason
    return "OTHER", "No unambiguous match in BRANCH_RULES"


def parse_rank(val: str):
    s = (val or "").strip()
    if not s:
        return None, "", "MISSING"
    m = re.match(r"^(\d+)([A-Za-z]*)$", s)
    if not m:
        return None, "", f"NON_NUMERIC:{s}"
    num = int(m.group(1))
    flag = m.group(2)
    if num <= 0:
        return num, flag, "NON_POSITIVE"
    return num, flag, ""


def read_input_rows(input_path: Path):
    text = input_path.read_text(encoding="utf-8-sig")
    lines = text.splitlines()
    header_idx = None
    delimiter = "\t"
    for i, line in enumerate(lines):
        if "Academic Program" in line and ("Opening Rank" in line or "Quota" in line):
            header_idx = i
            delimiter = "\t" if "\t" in line else ","
            break
    if header_idx is None:
        raise ValueError("Could not find header row in input file.")

    reader = csv.DictReader(lines[header_idx:], delimiter=delimiter)
    raw_fields = [f.strip() for f in (reader.fieldnames or [])]
    col_map = {}
    for key, aliases in COLUMN_ALIASES.items():
        for a in aliases:
            if a in raw_fields:
                col_map[key] = a
                break
        if key not in col_map:
            raise ValueError(f"Missing required column for '{key}'. Found: {raw_fields}")

    rows = []
    for r in reader:
        cleaned = {k.strip(): (v.strip() if v is not None else "") for k, v in r.items() if k is not None}
        if not any(cleaned.values()):
            continue
        if not cleaned.get(col_map["institute"]):
            continue
        rows.append({k: cleaned.get(v, "") for k, v in col_map.items()})
    return rows, col_map


def load_id_map(path: Path, key_col: str, val_col: str):
    if not path.exists():
        return {}
    with path.open("r", encoding="utf-8", newline="") as f:
        return {r[key_col]: r[val_col] for r in csv.DictReader(f)}


def save_id_map(path: Path, mapping: dict, key_col: str, val_col: str):
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow([key_col, val_col])
        for k, v in sorted(mapping.items(), key=lambda kv: kv[1]):
            w.writerow([k, v])


def main():
    parser = argparse.ArgumentParser(description="Normalise JoSAA opening/closing ranks for Next Manzil.")
    parser.add_argument("--input", required=True, help="Path to JoSAA input file (TSV/TXT/CSV).")
    parser.add_argument("--year", required=True, type=int, help="Counselling year (e.g. 2026).")
    parser.add_argument("--round", required=True, type=int, help="Round number (1 to 6).")
    parser.add_argument("--out", required=True, help="Output directory path.")
    parser.add_argument("--force", action="store_true", help="Overwrite existing rows for this year+round.")
    args = parser.parse_args()

    if not (1 <= args.round <= 6):
        raise ValueError("--round must be between 1 and 6.")
    if args.round >= 6:
        print(f"WARNING: Round {args.round} specified (JoSAA normally has 5 rounds).")

    input_path = Path(args.input)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    rows, col_map = read_input_rows(input_path)
    print(f"Read {len(rows)} input rows. Mapped columns: {col_map}")

    # Load frozen ID maps
    inst_map_path = out_dir / "institute_id_map.csv"
    prog_map_path = out_dir / "program_id_map.csv"
    inst_id_map = load_id_map(inst_map_path, "name_official", "institute_id")
    prog_id_map = load_id_map(prog_map_path, "key", "program_id")

    # Assign new institute IDs alphabetically
    all_inst_names = sorted({r["institute"] for r in rows})
    next_inst_num = len(inst_id_map) + 1
    for name in all_inst_names:
        if name not in inst_id_map:
            inst_id_map[name] = f"J{next_inst_num:03d}"
            next_inst_num += 1
    save_id_map(inst_map_path, inst_id_map, "name_official", "institute_id")

    # Build institutes metadata & type check
    institutes_out = {}
    type_check_out = {}
    for name in sorted(inst_id_map.keys()):
        iid = inst_id_map[name]
        itype, rule_used, doubtful = derive_institute_type(name)
        exam = "JEE_ADVANCED" if itype == "IIT" else "JEE_MAIN"
        state, state_status, city = propose_state_city(name)
        institutes_out[iid] = [iid, name, itype, exam, state, state_status, city, DATA_STATUS]
        type_check_out[name] = [name, itype, rule_used, doubtful]

    # Build programs & branch mapping review
    programs_out = {}
    branch_review = {}
    used_codes_per_inst = defaultdict(Counter)
    # Pre-populate used codes from existing prog_id_map
    for k, pid in prog_id_map.items():
        iid = k.split("||")[0]
        suffix = pid.split("-", 1)[1] if "-" in pid else pid
        base_code = suffix.split("-")[0]
        used_codes_per_inst[iid][base_code] += 1

    distinct_programs = sorted({(inst_id_map[r["institute"]], r["program"]) for r in rows})
    for iid, pname in distinct_programs:
        key = f"{iid}||{pname}"
        base_name, duration, degree = parse_program(pname)
        branch_id, reason = map_branch(base_name, degree, pname)
        if key not in prog_id_map:
            used_codes_per_inst[iid][branch_id] += 1
            cnt = used_codes_per_inst[iid][branch_id]
            code = branch_id if cnt == 1 else f"{branch_id}-{cnt}"
            prog_id_map[key] = f"{iid}-{code}"
        pid = prog_id_map[key]
        is_4yr_be_btech = (
            duration == 4
            and ("Bachelor of Technology" in degree or "Bachelor of Engineering" in degree)
            and branch_id != "OTHER"
        )
        in_mvp = 1 if is_4yr_be_btech else 0
        programs_out[pid] = [pid, iid, pname, duration, degree, branch_id, in_mvp, DATA_STATUS]
        branch_review[(pname, iid)] = [pname, iid, branch_id, reason]

    save_id_map(prog_map_path, prog_id_map, "key", "program_id")

    # Process cutoff rows
    new_cutoffs = []
    or_gt_cr = []
    rank_errors = []
    flagged_ranks = []
    unexpected_quotas = []
    unexpected_seat_types = []
    unexpected_genders = []
    seen_keys = Counter()

    for r in rows:
        iid = inst_id_map[r["institute"]]
        itype = institutes_out[iid][2]
        exam = institutes_out[iid][3]
        pid = prog_id_map[f"{iid}||{r['program']}"]
        branch_id = programs_out[pid][5]
        quota = r["quota"]
        seat_raw = r["seat_type"]
        gender_raw = r["gender"]

        if seat_raw in EXPECTED_SEAT_TYPES:
            category, is_pwd = EXPECTED_SEAT_TYPES[seat_raw]
        else:
            category, is_pwd = seat_raw, 0
            unexpected_seat_types.append(r)

        if gender_raw in EXPECTED_GENDERS:
            gender = EXPECTED_GENDERS[gender_raw]
        else:
            gender = gender_raw
            unexpected_genders.append(r)

        if itype == "IIT" and quota != "AI":
            unexpected_quotas.append(("IIT_NON_AI", r))
        elif itype != "IIT" and quota not in ("HS", "OS"):
            unexpected_quotas.append(("NON_IIT_OTHER", r))

        or_num, or_flag, or_err = parse_rank(r["opening_rank"])
        cr_num, cr_flag, cr_err = parse_rank(r["closing_rank"])
        rank_flag = or_flag or cr_flag
        if or_err or cr_err:
            rank_errors.append((r, or_err, cr_err))
        if rank_flag:
            flagged_ranks.append(r)
        if or_num is not None and cr_num is not None and or_num > cr_num:
            or_gt_cr.append((r, or_num, or_flag, cr_num, cr_flag))

        dup_key = (args.year, args.round, iid, pid, quota, category, is_pwd, gender)
        seen_keys[dup_key] += 1

        new_cutoffs.append([
            args.year, args.round, iid, pid, branch_id, quota, category, is_pwd, gender,
            "" if or_num is None else or_num,
            "" if cr_num is None else cr_num,
            rank_flag, exam, seat_raw, gender_raw, DATA_STATUS
        ])

    # Load existing cutoffs_all.csv for round merging
    all_path = out_dir / "cutoffs_all.csv"
    cutoff_header = [
        "year", "round", "institute_id", "program_id", "branch_id", "quota",
        "category", "is_pwd", "gender", "opening_rank", "closing_rank", "rank_flag",
        "exam", "seat_type_raw", "gender_raw", "data_status"
    ]
    existing_rows = []
    if all_path.exists():
        with all_path.open("r", encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            next(reader, None)
            for row in reader:
                if int(row[0]) == args.year and int(row[1]) == args.round:
                    if not args.force:
                        raise RuntimeError(
                            f"Year {args.year} Round {args.round} already exists in {all_path}. Use --force to overwrite."
                        )
                    continue
                existing_rows.append(row)

    merged_all = existing_rows + new_cutoffs
    with all_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(cutoff_header)
        w.writerows(merged_all)

    mvp_path = out_dir / "cutoffs_mvp.csv"
    mvp_rows = [
        row for row in merged_all
        if programs_out.get(row[3], [0]*7)[6] == 1 and int(row[7]) == 0
    ]
    with mvp_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(cutoff_header)
        w.writerows(mvp_rows)

    # Write institutes.csv
    with (out_dir / "institutes.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["institute_id", "name_official", "type", "exam", "state", "state_status", "city", "data_status"])
        w.writerows(institutes_out.values())

    # Write programs.csv
    with (out_dir / "programs.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["program_id", "institute_id", "program_name_official", "degree_duration_years", "degree_type", "branch_id", "in_mvp_scope", "data_status"])
        w.writerows(programs_out.values())

    # Write branch_mapping_review.csv
    with (out_dir / "branch_mapping_review.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["program_name_official", "institute_id", "branch_id_chosen", "reason"])
        w.writerows(branch_review.values())

    # Write institute_type_check.csv
    with (out_dir / "institute_type_check.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["name_official", "type_derived", "rule_used", "doubtful"])
        w.writerows(type_check_out.values())

    # Write data_quality_report.md
    dups = [k for k, v in seen_keys.items() if v > 1]
    inst_type_counts = Counter(v[2] for v in institutes_out.values())
    branch_counts = Counter(v[5] for v in programs_out.values())
    cat_counts = Counter(r[6] for r in new_cutoffs)
    pwd_counts = Counter(r[7] for r in new_cutoffs)
    gen_counts = Counter(r[8] for r in new_cutoffs)
    quota_counts = Counter(r[5] for r in new_cutoffs)

    report = [
        f"# Data Quality Report — JoSAA {args.year} Round {args.round}",
        "",
        f"- **Data status:** `{DATA_STATUS}` (cleaned and consistent only; NOT officially verified against josaa.nic.in)",
        f"- **Input rows:** {len(rows)}",
        f"- **Output rows (this round):** {len(new_cutoffs)}",
        f"- **Dropped rows:** {len(rows) - len(new_cutoffs)}",
        f"- **Merged `cutoffs_all.csv` total rows:** {len(merged_all)}",
        f"- **Merged `cutoffs_mvp.csv` total rows:** {len(mvp_rows)}",
        "",
        "## Validation Checks",
        f"- **Missing / non-numeric ranks:** {len(rank_errors)}",
        f"- **Ranks with letter flag (e.g., `P`):** {len(flagged_ranks)}",
        f"- **`opening_rank > closing_rank`:** {len(or_gt_cr)}",
        f"- **Duplicate keys:** {len(dups)}",
        f"- **Unexpected quotas:** {len(unexpected_quotas)}",
        f"- **Unexpected seat types:** {len(unexpected_seat_types)}",
        f"- **Unexpected genders:** {len(unexpected_genders)}",
        "",
        "## Counts",
        f"- **Institutes by type:** {dict(inst_type_counts)}",
        f"- **Programs by `branch_id`:** {dict(branch_counts)}",
        f"- **Rows by category:** {dict(cat_counts)}",
        f"- **Rows by `is_pwd`:** {dict(pwd_counts)}",
        f"- **Rows by gender:** {dict(gen_counts)}",
        f"- **Rows by quota:** {dict(quota_counts)}",
        "",
    ]
    if or_gt_cr:
        report.append("## `opening_rank > closing_rank` Examples (Preserved, Not Edited)")
        for r, on, of, cn, cf in or_gt_cr[:20]:
            report.append(f"- `{r['institute']}` | `{r['program']}` | `{r['quota']}` | `{r['seat_type']}` | `{r['gender']}` | OR=`{on}{of}` CR=`{cn}{cf}`")

    (out_dir / "data_quality_report.md").write_text("\n".join(report), encoding="utf-8")
    print(f"Done. Wrote {len(new_cutoffs)} round rows (total {len(merged_all)} all, {len(mvp_rows)} MVP) to {out_dir}")


if __name__ == "__main__":
    main()
