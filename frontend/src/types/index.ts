export interface SubmissionRequest {
  github_url: string;
  email: string;
}

export interface SubmissionResponse {
  id: string;
  status: string;
  message: string;
}

export interface ApiError {
  detail: string;
}
