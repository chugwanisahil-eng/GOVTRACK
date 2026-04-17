import { useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Eye } from "lucide-react";
import { useProjects, useContractors } from "@/hooks/useApi";

/* ---------- local utils ---------- */
const formatCurrency = (amount?: number) => {
  if (!amount) return "₹ 0";
  return `₹ ${amount.toLocaleString("en-IN")}`;
};

const AdminProjects = () => {
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const { data: contractors = [], isLoading: contractorsLoading } =
    useContractors();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  if (projectsLoading || contractorsLoading) {
    return (
      <DashboardLayout role="admin" title="Projects">
        <p className="p-6">Loading projects...</p>
      </DashboardLayout>
    );
  }

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      role="admin"
      title="Projects"
      subtitle="Manage all government projects"
    >
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="On-track">On-track</SelectItem>
            <SelectItem value="Delayed">Delayed</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <Link to="/admin/projects/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Project
          </Button>
        </Link>
      </div>

      {/* PROJECT LIST */}
      <div className="space-y-4">
        {filteredProjects.map((project) => (
          <Card key={project.id}>
            <CardContent className="p-5">
              <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{project.name}</h3>
                    <StatusBadge status={project.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {project.department} • {project.location}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Contractor: {project.contractor}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-sm">
                    <p className="text-muted-foreground">Budget</p>
                    <p className="font-medium">
                      {formatCurrency(project.budget)}
                    </p>
                  </div>

                  <Link to={`/admin/projects/${project.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default AdminProjects;
