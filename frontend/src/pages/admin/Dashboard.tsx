import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic2, CalendarDays, Building2, Ticket, Users, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const StatCard = ({ title, value, icon: Icon, loading }: { title: string; value: string | number; icon: any; loading: boolean }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold text-foreground">{loading ? "..." : value}</div>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data } = await adminApi.get("/admin/dashboard/stats");
      return data.data;
    },
  });

  const { data: charts, isLoading: chartsLoading } = useQuery({
    queryKey: ["admin-charts"],
    queryFn: async () => {
      const { data } = await adminApi.get("/admin/dashboard/charts");
      return data.data;
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Users" value={stats?.totalUsers ?? 0} icon={Users} loading={statsLoading} />
        <StatCard title="Active Today" value={stats?.activeToday ?? 0} icon={Users} loading={statsLoading} />
        <StatCard title="Ticket Orders" value={stats?.totalOrders ?? 0} icon={Ticket} loading={statsLoading} />
        <StatCard title="Revenue" value={`$${(stats?.totalRevenue ?? 0).toLocaleString()}`} icon={DollarSign} loading={statsLoading} />
        <StatCard title="Speakers" value={stats?.totalSpeakers ?? 0} icon={Mic2} loading={statsLoading} />
        <StatCard title="Companies" value={stats?.totalCompanies ?? 0} icon={Building2} loading={statsLoading} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">User Growth (30 days)</CardTitle></CardHeader>
          <CardContent>
            {chartsLoading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={charts?.userGrowth ?? []}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#FF6B35" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Users by Role</CardTitle></CardHeader>
          <CardContent>
            {chartsLoading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts?.usersByRole ?? []}>
                  <XAxis dataKey="role" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#FF6B35" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
