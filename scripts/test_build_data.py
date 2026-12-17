"""Job: tests for the validator. Imports build_data; exports nothing."""
import csv

from build_data import ROOT, is_sample, validate_cutoffs

INSTITUTES = {"I05"}
BRANCHES = {"CSE", "ECE", "ME", "CE", "CHE", "EE", "BT"}
PROGRAMS = {("I05", b) for b in BRANCHES}


def dirty_rows():
    path = ROOT / "data" / "cutoffs_dirty_sample.csv"
    with open(path, encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def test_counts_each_problem_in_dirty_sample():
    assert validate_cutoffs(dirty_rows(), INSTITUTES, BRANCHES, PROGRAMS) == {
        "opening_not_below_closing": 2,
        "bad_rank": 3,
        "unknown_institute": 1,
        "unknown_branch": 1,
        "bad_category": 1,
        "bad_year": 1,
        "bad_quota": 1,
        "duplicate_key": 2,
    }


def test_program_must_exist():
    valid = [r for r in dirty_rows() if r["expected_problem"] == "valid row"]
    assert validate_cutoffs(valid, INSTITUTES, BRANCHES, set()) == {"no_such_program": 1}


def test_sample_statuses():
    assert is_sample("SAMPLE_REPLACE_WITH_OFFICIAL")
    assert not is_sample("OFFICIAL")