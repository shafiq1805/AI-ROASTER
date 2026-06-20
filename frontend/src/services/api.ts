import axios from 'axios';
import type { SubmissionRequest, SubmissionResponse } from '../types';

// Empty baseURL → calls go to same origin, works with both:
// - Vite dev server proxy (/api → localhost:8000)
// - Docker nginx proxy (/api → backend:8000)
const api = axios.create({
  baseURL: '',
  timeout: 120000,
});

export const submitRepo = async (data: SubmissionRequest): Promise<SubmissionResponse> => {
  const response = await api.post<SubmissionResponse>('/api/v1/submissions', data);
  return response.data;
};

export default api;
