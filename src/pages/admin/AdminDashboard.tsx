import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsCard } from "@/components/StatsCard";
import { StatusBadge } from "@/components/StatusBadge";
import { ProgressBar } from "@/components/ProgressBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FolderKanban,
  Building2,
  MessageSquareWarning,
  IndianRupee,
  ArrowRight,
  Plus,
  TrendingUp,
  Users,
  AlertTriangle,
} from "lucide-react";
import {
  useProjects,
  useContractors,
  useComplaints,
} from "@/hooks/useApi";

const AdminDashboard = () => {
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const { data: contractors = [], isLoading: contractorsLoading } =
    useContractors();
  const { data: complaints = [], isLoading: complaintsLoading } =
    useComplaints();

  if (projectsLoading || contractorsLoading || complaintsLoading) {
    return <p className="p-6">Loading admin dashboard...</p>;
  }

  const totalBudget = projects.reduce(
    (sum, p) => sum + (p.budget || 0),
    0
  );

  const stats = {
    totalProjects: projects.length,
    totalContractors: contractors.length,
    pendingComplaints: complaints.filter(
      (c) => c.status !== "Resolved"
    ).length,
    totalBudget: totalBudget.toLocaleString("en-IN"),
  };

  const recentProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() -
        new Date(a.startDate).getTime()
    )
    .slice(0, 5);

  const pendingComplaints = complaints
    .filter((c) => c.status !== "Resolved")
    .slice(0, 4);

  return (
    <DashboardLayout
      role="admin"
      title="Admin Dashboard"
      subtitle="Manage all government projects"
    >
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects}
          icon={FolderKanban}
          variant="primary"
        />
        <StatsCard
          title="Active Contractors"
          value={stats.totalContractors}
          icon={Building2}
        />
        <StatsCard
          title="Pending Complaints"
          value={stats.pendingComplaints}
          icon={MessageSquareWarning}
          variant="warning"
        />
        <StatsCard
          title="Total Budget"
          value={`₹ ${stats.totalBudget}`}
          subtitle="Across all projects"
          icon={IndianRupee}
          variant="accent"
        />
      </div>

      {/* QUICK ACTIONS */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link to="/admin/projects/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add New Project
          </Button>
        </Link>
        <Link to="/admin/contractors">
          <Button variant="outline" className="gap-2">
            <Users className="w-4 h-4" />
            Manage Contractors
          </Button>
        </Link>
        <Link to="/admin/analytics">
          <Button variant="outline" className="gap-2">
            <TrendingUp className="w-4 h-4" />
            View Analytics
          </Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* PROJECTS */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex justify-between">
              <CardTitle>Recent Projects</CardTitle>
              <Link to="/admin/projects">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Project</th>
                    <th className="text-left py-2">Contractor</th>
                    <th className="text-left py-2">Progress</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProjects.map((project) => (
                    <tr key={project.id} className="border-b">
                      <td className="py-2">
                        <p className="font-medium">{project.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {project.department}
                        </p>
                      </td>
                      <td className="py-2">
                        {project.contractor}
                      </td>
                      <td className="py-2 w-32">
                        <ProgressBar
                          value={project.progress}
                          size="sm"
                        />
                      </td>
                      <td className="py-2">
                        <StatusBadge status={project.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          {/* COMPLAINTS */}
          <Card>
            <CardHeader className="flex justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                Pending Complaints
              </CardTitle>
              <Link to="/admin/complaints">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-3 bg-secondary/30 rounded-lg"
                >
                  <p className="text-xs text-muted-foreground">
                    {c.projectName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.description}
                  </p>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* CONTRACTORS */}
          <Card>
            <CardHeader>
              <CardTitle>Top Contractors</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {contractors.slice(0, 4).map((contractor) => (
                <div
                  key={contractor.id}
                  className="flex justify-between p-3 bg-secondary/30 rounded-lg"
                >
                  <div>
                    <p className="font-medium">
                      {contractor.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(contractor.projects?.length ?? 0)} projects
                    </p>
                  </div>
                  <span className="text-warning">
                    ★ {contractor.rating}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
