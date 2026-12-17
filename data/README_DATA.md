# Next Manzil: sample data (all SAMPLE, not real)

Every row here is synthetic. Institute names are fictional ("Sample IIT Alpha" and so on), all ranks, packages, fees and dates are invented, and the Hindi and Gujarati text is a draft that needs native-speaker review. Do not show any of it as real JoSAA data.

| File | What it holds |
|---|---|
| institutes.csv | 12 fictional institutes (4 IIT, 5 NIT, 2 IIIT, 1 GFTI) with sample NIRF rank, package, placement %, fees |
| branches.csv | 10 branches with English, Hindi and Gujarati names and a one-line description |
| programs.csv | 79 institute-branch pairs, seats, and the year a program was introduced |
| cutoffs.csv | 3,470 rows: opening and closing ranks by year (2024 to 2026), institute, branch, quota, category, gender |
| cutoffs_dirty_sample.csv | 12 deliberately bad rows to test the data validator (the last column says what is wrong) |
| quiz_questions.csv | 20 quiz questions in three languages, with answer options and the signals they feed |
| branch_weights.csv | Signal-to-branch weights from 0 to 3 (unreviewed by counsellors) |
| ui_strings.csv | Interface text in English, Hindi and Gujarati |
| checklist.csv | Documents and steps; dates are SAMPLE and must be replaced from the official JoSAA notice |
| year_notes.csv | Notes on unusual years (rounds, new programs) |
| demo_students.csv | 6 fake students for demos and tests |

To use real data later, keep the same columns, replace the rows from official josaa.nic.in archives, and change data_status from SAMPLE to OFFICIAL only after spot-checking.
