// React Query hooks for data fetching and mutations
// File: src/hooks/useApi.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  projectsApi,
  projectUpdatesApi,
  contractorsApi,
  complaintsApi,
  analyticsApi,
  authApi,
  documentsApi,
  ApiError,
} from '@/services/api';
import { useToast } from '@/hooks/use-toast';

// ============================================================================
// PROJECTS HOOKS
// ============================================================================

export function useProjects(filters?: {
  type?: string;
  status?: string;
  contractor_id?: string;
}) {
  return useQuery({
    queryKey: ['projects', filters],
    queryFn: () => projectsApi.getAll(filters),
    select: (data) => data.projects,
  });
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => projectsApi.getById(projectId!),
    enabled: !!projectId,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast({
        title: 'Project Created',
        description: 'New project has been added successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: any }) =>
      projectsApi.update(projectId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', data.id] });
      toast({
        title: 'Project Updated',
        description: 'Project has been updated successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: projectsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast({
        title: 'Project Deleted',
        description: 'Project has been removed successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// ============================================================================
// PROJECT UPDATES HOOKS
// ============================================================================

export function useProjectUpdates(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-updates', projectId],
    queryFn: () => projectUpdatesApi.getByProject(projectId!),
    enabled: !!projectId,
    select: (data) => data.updates,
  });
}

export function useCreateProjectUpdate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: any }) =>
      projectUpdatesApi.create(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project-updates', variables.projectId] });
      toast({
        title: 'Update Submitted',
        description: 'Your progress update has been submitted successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// ============================================================================
// CONTRACTORS HOOKS
// ============================================================================

export function useContractors() {
  return useQuery({
    queryKey: ['contractors'],
    queryFn: () => contractorsApi.getAll(),
    select: (data) => data.contractors,
  });
}

export function useContractor(contractorId: string | undefined) {
  return useQuery({
    queryKey: ['contractors', contractorId],
    queryFn: () => contractorsApi.getById(contractorId!),
    enabled: !!contractorId,
  });
}

export function useCreateContractor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: contractorsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractors'] });
      toast({
        title: 'Contractor Added',
        description: 'New contractor has been registered successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// ============================================================================
// COMPLAINTS HOOKS
// ============================================================================

export function useComplaints(filters?: {
  status?: string;
  citizen_id?: number;
  contractor_id?: string;
}) {
  return useQuery({
    queryKey: ['complaints', filters],
    queryFn: () => complaintsApi.getAll(filters),
    select: (data) => data.complaints,
  });
}

export function useComplaint(complaintId: string | undefined) {
  return useQuery({
    queryKey: ['complaints', complaintId],
    queryFn: () => complaintsApi.getById(complaintId!),
    enabled: !!complaintId,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: complaintsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      toast({
        title: 'Complaint Submitted',
        description: 'Your complaint has been registered and will be reviewed shortly.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ complaintId, data }: { complaintId: string; data: any }) =>
      complaintsApi.update(complaintId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: ['complaints', data.id] });
      toast({
        title: 'Complaint Updated',
        description: 'Complaint status has been updated.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// ============================================================================
// ANALYTICS HOOKS
// ============================================================================

export function useAnalytics() {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: analyticsApi.getStats,
  });
}

// ============================================================================
// AUTHENTICATION HOOKS
// ============================================================================

export function useRegisterCitizen() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: authApi.registerCitizen,
    onSuccess: (data) => {
      toast({
        title: 'Registration Successful',
        description: `Welcome to GovTrack, ${data.user.email}!`,
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Registration Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useLogin() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      // Store user data in localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      toast({
        title: 'Login Successful',
        description: `Welcome back!`,
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Login Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useVerifyAadhaar() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: authApi.verifyAadhaar,
    onSuccess: (data) => {
      if (data.verified) {
        toast({
          title: 'Aadhaar Verified',
          description: 'Your identity has been verified successfully.',
        });
      }
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Verification Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// ============================================================================
// DOCUMENTS HOOKS
// ============================================================================

export function useUploadDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: any }) =>
      documentsApi.upload(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      toast({
        title: 'Document Uploaded',
        description: 'Document has been uploaded successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Upload Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUploadImage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: any }) =>
      documentsApi.uploadImage(projectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      toast({
        title: 'Image Uploaded',
        description: 'Image has been uploaded successfully.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Upload Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}