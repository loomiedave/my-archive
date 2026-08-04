export type Trade = {
  id?: string;
  account_id?: string | null;
  pair: string;
  direction: string;
  outcome: string;
  strategy?: string;
  risk?: number | null;
  result?: number | null;
  rr_planned?: number | null;
  rr_achieved?: number | null;
  notes?: string;
  lesson?: string | null;
  executed: boolean;
  screenshot_url?: string | null;
  screenshot_url_2?: string | null;
  mistake_tags?: string[] | null;
  date: string;
  created_at?: string;
};

export type statsTrade = {
  account_id?: string | null;
  outcome: string;
  result?: number | null;
  pair: string;
  strategy?: string;
  date: string;
  rr_planned?: number | null;
  rr_achieved?: number | null;
  lesson?: string | null;
  executed?: boolean;
  mistake_tags?: string[] | null;
};
