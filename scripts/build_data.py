"""Job: validate data\\*.csv and write JSON for the app.
Imports: standard library. Exports: validate_cutoffs, is_sample, main."""
import csv
import json
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SCHEMAS = {
    "institutes": "institute_id,name,type,state,city,established,nirf_engg_rank_sample,median_package_lpa_sample,placement_pct_sample,placement_definition,tuition_lakh_per_year_sample,hostel_available,data_status,source_note",
    "branches": "branch_id,name_en,name_hi,name_gu,description_en,translation_status",
    "programs": "program_id,institute_id,branch_id,seats_2026,introduced_year,note,data_status",
    "cutoffs": "year,institute_id,branch_id,quota,category,gender,final_round,opening_rank,closing_rank,data_status",
    "quiz_questions": "question_id,section,question_en,question_hi,question_gu,answer_type,options,signal_ids,translation_status",
    "branch_weights": "signal_id,branch_id,weight,review_status",
    "ui_strings": "key,en,hi,gu,translation_status",
    "checklist": "item_id,type,title_en,detail_en,sample_date,source,last_updated,data_status,note",
    "year_notes": "year,note_en,applies_to,status",
    "demo_students": "student_id,display_name,exam,rank,category,gender_quota,home_state,answers_json,data_status",
}
NUMBERS = {
    "institutes": ["established", "nirf_engg_rank_sample", "median_package_lpa_sample",
                   "placement_pct_sample", "tuition_lakh_per_year_sample"],
    "programs": ["seats_2026", "introduced_year"],
    "cutoffs": ["year", "final_round", "opening_rank", "closing_rank"],
    "branch_weights": ["weight"],
    "year_notes": ["year"],
    "demo_students": ["rank"],
}
YEARS = {"2024", "2025", "2026"}
ALLOWED = {
    "quota": {"AI", "HS", "OS"},
    "category": {"OPEN", "EWS", "OBC-NCL", "SC", "ST"},
    "gender": {"GENDER_NEUTRAL", "FEMALE_ONLY"},
}
KEY = ["year", "institute_id", "branch_id", "quota", "category", "gender"]


def positive_int(text):
    return int(text) if text.isascii() and text.isdigit() and int(text) > 0 else None


def validate_cutoffs(rows, institutes, branches, programs):
    """Return a Counter of problem type -> number of rows."""
    problems, seen = Counter(), set()
    for row in rows:
        opening, closing = positive_int(row["opening_rank"]), positive_int(row["closing_rank"])
        if opening is None or closing is None:
            problems["bad_rank"] += 1
        elif opening >= closing:
            problems["opening_not_below_closing"] += 1
        if row["year"] not in YEARS:
            problems["bad_year"] += 1
        for field, allowed in ALLOWED.items():
            if row[field] not in allowed:
                problems["bad_" + field] += 1
        institute, branch = row["institute_id"], row["branch_id"]
        if institute not in institutes:
            problems["unknown_institute"] += 1
        if branch not in branches:
            problems["unknown_branch"] += 1
        if institute in institutes and branch in branches and (institute, branch) not in programs:
            problems["no_such_program"] += 1
        key = tuple(row[name] for name in KEY)
        if key in seen:
            problems["duplicate_key"] += 1
        seen.add(key)
    return problems


def is_sample(status):
    return status.upper().startswith("SAMPLE")


def read_table(name):
    with open(ROOT / "data" / f"{name}.csv", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        if ",".join(reader.fieldnames or []) != SCHEMAS[name]:
            raise ValueError(f"{name}.csv: header does not match the schema")
        rows = list(reader)
    if any(None in row or None in row.values() for row in rows):
        raise ValueError(f"{name}.csv: a row has the wrong number of columns")
    return rows


def convert(name, rows, problems):
    out = []
    for row in rows:
        item = dict(row)
        for field in NUMBERS.get(name, []):
            try:
                number = float(item[field]) if item[field] else None
                item[field] = int(number) if number is not None and number.is_integer() else number
            except ValueError:
                problems[f"{name}_bad_number"] += 1
        out.append(item)
    return out


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    path.write_text(text, encoding="utf-8")


def main():
    try:
        tables = {name: read_table(name) for name in SCHEMAS}
    except (OSError, ValueError) as error:
        print(f"ERROR: {error}")
        return 1

    institutes = {r["institute_id"] for r in tables["institutes"]}
    branches = {r["branch_id"] for r in tables["branches"]}
    programs = {(r["institute_id"], r["branch_id"]) for r in tables["programs"]}
    problems = validate_cutoffs(tables["cutoffs"], institutes, branches, programs)
    converted = {name: convert(name, rows, problems) for name, rows in tables.items()}

    if problems:
        for problem, count in sorted(problems.items()):
            print(f"{problem}: {count}")
        print("Build stopped. Nothing was written.")
        return 1

    out = ROOT / "public" / "data"
    for name, rows in converted.items():
        if name not in ("cutoffs", "ui_strings"):
            write_json(out / f"{name}.json", rows)
    for old in (out / "cutoffs").glob("*.json"):
        old.unlink()
    for branch in sorted(branches):
        rows = [r for r in converted["cutoffs"] if r["branch_id"] == branch]
        write_json(out / "cutoffs" / f"{branch}.json", rows)

    ui = {r["key"]: {lang: r[lang] for lang in ("en", "hi", "gu")} for r in tables["ui_strings"]}
    write_json(ROOT / "src" / "i18n" / "ui.generated.json", ui)

    statuses = Counter()
    for rows in tables.values():
        for row in rows:
            status = row.get("data_status") or row.get("status", "")
            if status:
                statuses[status] += 1
    write_json(out / "meta.json", {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "row_counts": {name: len(rows) for name, rows in tables.items()},
        "data_status": statuses,
        "has_sample": any(is_sample(s) for s in statuses),
    })
    print(f"OK: {len(tables)} files checked, {len(tables['cutoffs'])} cutoff rows written.")
    return 0


if __name__ == "__main__":
    sys.exit(main())