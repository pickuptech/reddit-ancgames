import type {
  CommentResponse,
  ErrorResponse,
  InitResponse,
  LeaderboardResponse,
  SubmitResponse,
} from '../../shared/api';

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const isErrorResponse = (value: unknown): value is ErrorResponse =>
  typeof value === 'object' &&
  value !== null &&
  'status' in value &&
  value.status === 'error' &&
  'message' in value &&
  typeof value.message === 'string';

/** Every success response carries a `type` discriminator matching its route. */
const hasType = <T extends { type: string }>(
  value: unknown,
  type: T['type']
): value is T =>
  typeof value === 'object' &&
  value !== null &&
  'type' in value &&
  value.type === type;

const request = async <T extends { type: string }>(
  type: T['type'],
  path: string,
  init?: RequestInit
): Promise<T> => {
  const res = await fetch(path, init);
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = isErrorResponse(body) ? body.message : `HTTP ${res.status}`;
    throw new ApiError(message, res.status);
  }
  if (!hasType<T>(body, type)) {
    throw new ApiError(`Unexpected response from ${path}`, res.status);
  }
  return body;
};

const postInit = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  init: () => request<InitResponse>('init', '/api/init'),
  submit: (path: number[]) =>
    request<SubmitResponse>('submit', '/api/submit', postInit({ path })),
  leaderboard: () =>
    request<LeaderboardResponse>('leaderboard', '/api/leaderboard'),
  comment: () =>
    request<CommentResponse>('comment', '/api/comment', postInit({})),
};
