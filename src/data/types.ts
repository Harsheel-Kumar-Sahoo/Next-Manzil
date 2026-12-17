// Job: shapes of the JSON data. Imports nothing; exports row types.
export type Quota = 'AI' | 'HS' | 'OS';
export type Category = 'OPEN' | 'EWS' | 'OBC-NCL' | 'SC' | 'ST';
export type Gender = 'GENDER_NEUTRAL' | 'FEMALE_ONLY';

export type Institute = {
  institute_id: string; name: string; type: 'IIT' | 'NIT' | 'IIIT' | 'GFTI';
  state: string; city: string; established: number; nirf_engg_rank_sample: number | null;
  median_package_lpa_sample: number | null; placement_pct_sample: number | null;
  placement_definition: string; tuition_lakh_per_year_sample: number | null;
  hostel_available: string; data_status: string; source_note: string;
};
export type Branch = {
  branch_id: string; name_en: string; name_hi: string; name_gu: string;
  description_en: string; translation_status: string;
};
export type Program = {
  program_id: string; institute_id: string; branch_id: string; seats_2026: number | null;
  introduced_year: number | null; note: string; data_status: string;
};
export type Cutoff = {
  year: number; institute_id: string; branch_id: string; quota: Quota; category: Category;
  gender: Gender; final_round: number; opening_rank: number; closing_rank: number; data_status: string;
};
export type QuizQuestion = {
  question_id: string; section: string; question_en: string; question_hi: string; question_gu: string;
  answer_type: 'rate' | 'yes_no' | 'rank'; options: string; signal_ids: string; translation_status: string;
};
export type BranchWeight = { signal_id: string; branch_id: string; weight: number; review_status: string };
export type ChecklistItem = {
  item_id: string; type: 'document' | 'step'; title_en: string; detail_en: string; sample_date: string;
  source: string; last_updated: string; data_status: string; note: string;
};
export type YearNote = { year: number; note_en: string; applies_to: string; status: string };
export type DemoStudent = {
  student_id: string; display_name: string; exam: string; rank: number | null; category: Category;
  gender_quota: Gender; home_state: string; answers_json: string; data_status: string;
};
export type Meta = {
  generated_at: string; row_counts: Record<string, number>;
  data_status: Record<string, number>; has_sample: boolean;
};
export type Tables = {
  institutes: Institute[]; branches: Branch[]; programs: Program[]; quiz_questions: QuizQuestion[];
  branch_weights: BranchWeight[]; checklist: ChecklistItem[]; year_notes: YearNote[];
  demo_students: DemoStudent[];
};