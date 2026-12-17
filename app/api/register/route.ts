import { forward } from '@/lib/backend';

export const maxDuration = 30;

export function POST(request: Request) {
  return forward(request, 'register', ['email', 'fullName', 'characterName', 'selfieFilename']);
}
