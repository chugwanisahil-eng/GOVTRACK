import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  MessageSquareWarning,
  Calendar,
  Upload,
  ArrowRight,
} from "lucide-react";
import {
  useComplaints,
  useProjects,
  useCreateComplaint,
} from "@/hooks/useApi";

const CitizenComplaints = () => {
  const citizenId = 1; // later from auth
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const preselectedProjectId = searchParams.get("projectId");

  const { data: complaints = [], isLoading: complaintsLoading } =
    useComplaints({ citizen_id: citizenId });

  const { data: projects = [], isLoading: projectsLoading } =
    useProjects();

  const createComplaint = useCreateComplaint();

  const [showForm, setShowForm] = useState(!!preselectedProjectId);
  const [selectedProject, setSelectedProject] = useState(
    preselectedProjectId || ""
  );
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    await createComplaint.mutateAsync({
      id: `CMP-${Date.now()}`, // ✅ ADD THIS
      project_id: selectedProject,
      citizen_id: citizenId,
      category,
      description,
    });

    toast({
      title: "Complaint Submitted",
      description:
        "Your complaint has been registered and will be reviewed shortly.",
    });

    setShowForm(false);
    setSelectedProject("");
    setCategory("");
    setDescription("");
  } catch {
    toast({
      title: "Submission Failed",
      description: "Please try again later.",
      variant: "destructive",
    });
  }
};

  const getStatusSteps = (status: string) => {
    const steps = ["Submitted", "Under Review", "Assigned", "Resolved"];
    const currentIndex = steps.indexOf(status);
    return steps.map((step, i) => ({
      label: step,
      completed: i <= currentIndex,
      current: i === currentIndex,
    }));
  };

  if (complaintsLoading || projectsLoading) {
    return <p className="p-6">Loading complaints...</p>;
  }

  return (
    <DashboardLayout
      role="citizen"
      title="My Complaints"
      subtitle="File and track your complaints"
    >
      <Tabs
        defaultValue={showForm ? "new" : "history"}
        className="space-y-6"
      >
        <TabsList>
          <TabsTrigger value="history">Complaint History</TabsTrigger>
          <TabsTrigger value="new">New Complaint</TabsTrigger>
        </TabsList>

        {/* HISTORY */}
        <TabsContent value="history" className="space-y-4">
          {complaints.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquareWarning className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  You haven't filed any complaints yet.
                </p>
                <Button
                  className="mt-4 gap-2"
                  onClick={() => setShowForm(true)}
                >
                  <Plus className="w-4 h-4" />
                  File Your First Complaint
                </Button>
              </CardContent>
            </Card>
          ) : (
            complaints.map((complaint) => (
              <Card key={complaint.id}>
                <CardContent className="p-5">
                  <div className="flex justify-between mb-3">
                    <div>
                      <span className="text-xs text-muted-foreground">
                        #{complaint.id}
                      </span>
                      <h3 className="font-semibold">
                        {complaint.projectName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {complaint.category}
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      {complaint.createdAt}
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">
                    {complaint.description}
                  </p>

                  <div className="flex items-center gap-2 mb-2">
                    <StatusBadge status={complaint.status} />
                  </div>

                  <div className="flex gap-1">
                    {getStatusSteps(complaint.status).map((step) => (
                      <div key={step.label} className="flex-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            step.completed
                              ? "bg-primary"
                              : "bg-secondary"
                          }`}
                        />
                        <p
                          className={`text-xs mt-1 ${
                            step.current
                              ? "text-primary font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* NEW */}
        <TabsContent value="new">
          <Card>
            <CardHeader>
              <CardTitle>File a New Complaint</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label>Select Project</Label>
                  <Select
                    value={selectedProject}
                    onValueChange={setSelectedProject}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Road issue">Road issue</SelectItem>
                      <SelectItem value="Delay issue">Delay issue</SelectItem>
                      <SelectItem value="Service problem">
                        Service problem
                      </SelectItem>
                      <SelectItem value="Quality concern">
                        Quality concern
                      </SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Attach Image (Optional)</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer">
                    <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm text-muted-foreground">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                </div>

                <Button type="submit" className="w-full gap-2">
                  Submit Complaint
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default CitizenComplaints;
