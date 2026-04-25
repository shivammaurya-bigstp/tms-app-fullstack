import { useQuery } from '@tanstack/react-query';
import type { MeResponse } from '@tms/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export function DashboardPage() {
  const { logout } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api.get<MeResponse>('/me')).data,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">TMS</h1>
        <Button variant="outline" onClick={logout}>
          Log out
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {isLoading && <p>Loading…</p>}
          {error && <p className="text-red-600">Failed to load /me</p>}
          {data && (
            <>
              <p>
                <span className="font-medium">Firm:</span> {data.firm?.name ?? '—'}
              </p>
              <p>
                <span className="font-medium">Email:</span> {data.user.email}
              </p>
              <p>
                <span className="font-medium">Role:</span> {data.user.role}
              </p>
              <p className="pt-4 text-slate-500">
                Phase 1 scaffold. Master data and challan flows land in Phase 2+ — see{' '}
                <code>docs/roadmap.md</code>.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
