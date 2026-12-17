import { callBackend } from '@/lib/backend';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export function GET() {
  return callBackend();
}
