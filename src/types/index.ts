export type OutputFormat = 'pdf' | 'pptx' | 'xlsx';
export type JobStatus = 'draft' | 'analyzing' | 'awaiting_confirmation' | 'rendering' | 'completed' | 'failed' | 'cancelled';

export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface AiPreferences {
  default_model: string | null;
  temperature: number;
  effective_model: string;
  is_default: boolean;
}

export interface TemplateItem {
  id: string;
  name: string;
  output_format: OutputFormat;
  size_bytes: number;
  created_at: string;
  parsed_schema_json?: any;
}

export interface ProposedMapping {
  target: string;
  source: string;
  transform?: string | null;
  note?: string | null;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  kind: 'choice' | 'text' | 'number' | 'date_format' | 'currency_format';
  options?: string[] | null;
  default?: string | null;
}

export interface GenerationJob {
  job_id: string;
  status: JobStatus;
  template_id: string;
  proposed_mapping?: ProposedMapping[];
  clarification_questions?: ClarificationQuestion[];
  assumptions?: string[];
  output?: {
    file_name: string;
    size_bytes: number;
    sha256: string;
    download_url: string;
  } | null;
  error?: {
    code: string;
    message: string;
  } | null;
  created_at: string;
  updated_at: string;
}
