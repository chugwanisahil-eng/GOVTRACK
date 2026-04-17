import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsCard } from "@/components/StatsCard";
import { StatusBadge } from "@/components/StatusBadge";
import { ProgressBar } from "@/components/ProgressBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FolderKanban,
  AlertTriangle,
  CheckCircle2,
  MessageSquareWarning,
  ArrowRight,
  Upload,
} from "lucide-react";
import { useProjects, useComplaints } from "@/hooks/useApi";
import { formatCurrency, formatDate } from "@/data/mockData";

const ContractorDashboard = () => {
  const contractorId = "CON001"; // later from auth context

  // ✅ API data
  const { data: myProjects = [], isLoading: projectsLoading } =
    useProjects({ contractor_id: contractorId });

  const { data: myComplaints = [], isLoading: complaintsLoading } =
    useComplaints({ contractor_id: contractorId });

  const stats = {
    totalProjects: myProjects.length,
    activeProjects: myProjects.filter(p => p.status !== "Completed").length,
    completedProjects: myProjects.filter(p => p.status === "Completed").length,
    pendingComplaints: myComplaints.filter(c => c.status !== "Resolved").length,
  };

  if (projectsLoading || complaintsLoading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <DashboardLayout
      role="contractor"
      title="Dashboard"
      subtitle="Manage your assigned projects"
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Projects" value={stats.totalProjects} icon={FolderKanban} />
        <StatsCard title="Active Projects" value={stats.activeProjects} icon={AlertTriangle} />
        <StatsCard title="Completed" value={stats.completedProjects} icon={CheckCircle2} />
        <StatsCard title="Pending Complaints" value={stats.pendingComplaints} icon={MessageSquareWarning} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Projects */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex justify-between">
              <CardTitle>My Projects</CardTitle>
              <Link to="/contractor/projects">
                <Button variant="ghost" size="sm">View All <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </CardHeader>

            <CardContent className="space-y-4">
              {myProjects.map(project => (
                <div key={project.id} className="p-4 bg-secondary/30 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <Link
                      to={`/contractor/project/${project.id}`}
                      className="font-semibold hover:text-primary"
                    >
                      {project.name}
                    </Link>
                    <StatusBadge status={project.status} />
                  </div>

                  <ProgressBar value={project.progress} size="sm" />

                  <div className="flex justify-between mt-3 text-sm">
                    <span>Budget: {formatCurrency(project.budget)}</span>
                    <Link to={`/contractor/updates?projectId=${project.id}`}>
                      <Button size="sm" variant="outline">
                        <Upload className="w-3 h-3 mr-1" />
                        Update
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Complaints */}
        <Card>
          <CardHeader className="flex justify-between">
            <CardTitle>Assigned Complaints</CardTitle>
            <Link to="/contractor/complaints">
              <Button variant="ghost" size="sm">View All <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </CardHeader>

          <CardContent className="space-y-3">
            {myComplaints.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                No complaints assigned
              </p>
            ) : (
              myComplaints.slice(0, 3).map(c => (
                <div key={c.id} className="p-3 bg-secondary/30 rounded-lg">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium">{c.projectName}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs mt-1">{c.description}</p>
                  <p className="text-xs mt-1">{formatDate(c.createdAt)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ContractorDashboard;
