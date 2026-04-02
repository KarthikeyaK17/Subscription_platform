import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { UserScoreEditor } from "@/components/admin/user-score-editor";
import { getAdminUsers } from "@/lib/data/repositories";

export default async function AdminUsersPage() {
  const users = await getAdminUsers();

  return (
    <AdminShell title="User management" description="Review user roles, charity settings, and account state.">
      <Card className="overflow-hidden rounded-[30px]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-muted/60">
            <tr>
              <th className="px-6 py-4 font-medium uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 font-medium uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 font-medium uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 font-medium uppercase tracking-wider">Charity %</th>
              <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-white/2 transition-colors">
                <td className="px-6 py-5 font-semibold text-white">{user.fullName}</td>
                <td className="px-6 py-5 text-muted">{user.email}</td>
                <td className="px-6 py-5">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${user.role === 'admin' ? 'bg-sun/10 text-sun border-sun/20' : 'bg-white/10 text-muted border-white/10'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-5 text-sun font-bold">{user.charityPercentage}%</td>
                <td className="px-6 py-5 text-right">
                  <UserScoreEditor userId={user.id} userName={user.fullName} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AdminShell>
  );
}
