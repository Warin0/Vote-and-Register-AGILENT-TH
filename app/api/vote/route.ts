import { forward } from '@/lib/backend';

export const maxDuration = 30;

export function POST(request: Request) {
  return forward(request, 'vote', ['email', 'choice']);
}
