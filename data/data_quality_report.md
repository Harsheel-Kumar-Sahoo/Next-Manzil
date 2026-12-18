# Data Quality Report — JoSAA 2026 Round 1

- **Data status:** `UNVERIFIED_USER_SUPPLIED` (cleaned and consistent only; NOT officially verified against josaa.nic.in)
- **Input rows:** 13297
- **Output rows (this round):** 13297
- **Dropped rows:** 0
- **Merged `cutoffs_all.csv` total rows:** 13297
- **Merged `cutoffs_mvp.csv` total rows:** 6857

## Validation Checks
- **Missing / non-numeric ranks:** 7
- **Ranks with letter flag (e.g., `P`):** 207
- **`opening_rank > closing_rank`:** 7
- **Duplicate keys:** 0
- **Unexpected quotas:** 2936
- **Unexpected seat types:** 5
- **Unexpected genders:** 5

## Counts
- **Institutes by type:** {'GFTI': 64, 'IIIT': 24, 'NIT': 31, 'IIT': 24}
- **Programs by `branch_id`:** {'OTHER': 393, 'CSE': 145, 'ECE': 127, 'MNC': 50, 'ME': 81, 'CHE': 44, 'CE': 74, 'EE': 64, 'DSAI': 27, 'EP': 25, 'BT': 13}
- **Rows by category:** {'OPEN': 3542, 'EWS': 2273, 'OBC-NCL': 2975, 'SC': 2461, 'ST': 2041, '': 5}
- **Rows by `is_pwd`:** {0: 11304, 1: 1993}
- **Rows by gender:** {'GENDER_NEUTRAL': 8570, 'FEMALE_ONLY': 4722, '': 5}
- **Rows by quota:** {'AI': 6235, 'HS': 3291, 'OS': 3635, 'GO': 37, 'JK': 80, 'LA': 14, '': 5}

## `opening_rank > closing_rank` Examples (Preserved, Not Edited)
- `Indian Institute of Technology Hyderabad` | `Engineering Science (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`315` CR=`109P`
- `Indian Institute of Technology Hyderabad` | `Mechanical Engineering (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`293` CR=`73P`
- `Indian Institute of Technology Kanpur` | `Civil Engineering (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`255` CR=`132P`
- `Indian Institute of Technology Kanpur` | `Mechanical Engineering (4 Years, Bachelor of Technology)` | `AI` | `OBC-NCL (PwD)` | `Gender-Neutral` | OR=`109` CR=`106P`
- `Indian Institute of Technology Madras` | `Civil Engineering (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`162` CR=`125P`
- `Indian Institute of Technology (ISM) Dhanbad` | `Electronics and Communication Engineering (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`289` CR=`86P`
- `Indian Institute of Technology Guwahati` | `Mechanical Engineering (4 Years, Bachelor of Technology)` | `AI` | `OPEN (PwD)` | `Gender-Neutral` | OR=`209` CR=`127P`