// API Service for GovTrack Frontend
// Base configuration and utility functions

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types matching backend models
export interface User {
  id: number;
  email: string;
  role: 'citizen' | 'contractor' | 'admin';
  aadhaar?: string;
  contractor_id?: string;
  created_at: string;
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export const useUpdateComplaint = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: string;
    }) => {
      const res = await axios.put(`/api/complaints/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
    },
  });
};


export interface Project {
  id: string;
  name: string;
  description: string;
  department: string;
  type: 'Road' | 'Water' | 'Electricity' | 'Health';
  status: 'On-track' | 'Delayed' | 'Completed';
  progress: number;
  budget: number;
  location: string;
  startDate: string;
  endDate: string;
  contractor: string;
  contractorId: string;
  delayReason?: string;
  documents: string[];
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface Contractor {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  specialization?: string;
  projects: Array<{ id: string; name: string }>;
  created_at: string;
}

export interface Complaint {
  id: string;
  projectId: string;
  projectName: string;
  citizenId: string;
  category: string;
  description: string;
  status: 'Submitted' | 'Under Review' | 'Assigned' | 'Resolved';
  assignedTo?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectUpdate {
  id: number;
  project_id: string;
  progress: number;
  notes: string;
  delay_reason?: string;
  created_at: string;
}

export interface AnalyticsStats {
  totalProjects: number;
  completed: number;
  delayed: number;
  onTrack: number;
  totalBudget: number;
  avgProgress: number;
  totalContractors: number;
  totalComplaints: number;
  pendingComplaints: number;
  projectsByType: Record<string, number>;
}

// HTTP Helper Functions
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new ApiError(response.status, error.error || 'Request failed');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Network error. Please check your connection.');
  }
}

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export const authApi = {
  // Citizen Registration
  registerCitizen: async (data: {
    email: string;
    aadhaar: string;
    password?: string;
  }): Promise<{ message: string; user: User }> => {
    return fetchApi('/auth/citizen/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Login (all roles)
  login: async (data: {
    email: string;
    contractor_id?: string;
  }): Promise<{ message: string; user: User }> => {
    return fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Verify Aadhaar
  verifyAadhaar: async (aadhaar: string): Promise<{ verified: boolean; message: string }> => {
    return fetchApi('/auth/verify-aadhaar', {
      method: 'POST',
      body: JSON.stringify({ aadhaar }),
    });
  },
};

// ============================================================================
// PROJECTS API
// ============================================================================

export const projectsApi = {
  // Get all projects with optional filters
  getAll: async (filters?: {
    type?: string;
    status?: string;
    contractor_id?: string;
  }): Promise<{ projects: Project[] }> => {
    const params = new URLSearchParams();
    if (filters?.type) params.append('type', filters.type);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.contractor_id) params.append('contractor_id', filters.contractor_id);
    
    const query = params.toString();
    return fetchApi(`/projects${query ? `?${query}` : ''}`);
  },

  // Get single project
  getById: async (projectId: string): Promise<Project> => {
    return fetchApi(`/projects/${projectId}`);
  },

  // Create project (Admin only)
  create: async (data: {
    id: string;
    name: string;
    description: string;
    department: string;
    type: string;
    budget: number;
    location: string;
    start_date: string;
    end_date: string;
    contractor_id: string;
    status?: string;
    progress?: number;
  }): Promise<Project> => {
    return fetchApi('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update project
  update: async (
    projectId: string,
    data: Partial<{
      name: string;
      description: string;
      status: string;
      progress: number;
      budget: number;
      location: string;
      delay_reason: string;
      end_date: string;
    }>
  ): Promise<Project> => {
    return fetchApi(`/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Delete project (Admin only)
  delete: async (projectId: string): Promise<{ message: string }> => {
    return fetchApi(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// PROJECT UPDATES API
// ============================================================================

export const projectUpdatesApi = {
  // Get updates for a project
  getByProject: async (projectId: string): Promise<{ updates: ProjectUpdate[] }> => {
    return fetchApi(`/projects/${projectId}/updates`);
  },

  // Submit update (Contractor)
  create: async (
    projectId: string,
    data: {
      progress: number;
      notes: string;
      delay_reason?: string;
    }
  ): Promise<ProjectUpdate> => {
    return fetchApi(`/projects/${projectId}/updates`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ============================================================================
// DOCUMENTS API
// ============================================================================

export const documentsApi = {
  // Upload document metadata
  upload: async (
    projectId: string,
    data: {
      filename: string;
      file_type: string;
    }
  ): Promise<{ id: number; filename: string }> => {
    return fetchApi(`/projects/${projectId}/documents`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Upload image metadata
  uploadImage: async (
    projectId: string,
    data: {
      filename: string;
    }
  ): Promise<{ id: number; filename: string }> => {
    return fetchApi(`/projects/${projectId}/images`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ============================================================================
// CONTRACTORS API
// ============================================================================

export const contractorsApi = {
  // Get all contractors
  getAll: async (): Promise<{ contractors: Contractor[] }> => {
    return fetchApi('/contractors');
  },

  // Get single contractor
  getById: async (contractorId: string): Promise<Contractor> => {
    return fetchApi(`/contractors/${contractorId}`);
  },

  // Create contractor (Admin only)
  create: async (data: {
    id: string;
    name: string;
    email: string;
    phone: string;
    rating?: number;
    specialization?: string;
  }): Promise<Contractor> => {
    return fetchApi('/contractors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ============================================================================
// COMPLAINTS API
// ============================================================================

export const complaintsApi = {
  // Get all complaints with optional filters
  getAll: async (filters?: {
    status?: string;
    citizen_id?: number;
    contractor_id?: string;
  }): Promise<{ complaints: Complaint[] }> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.citizen_id) params.append('citizen_id', filters.citizen_id.toString());
    if (filters?.contractor_id) params.append('contractor_id', filters.contractor_id);
    
    const query = params.toString();
    return fetchApi(`/complaints${query ? `?${query}` : ''}`);
  },

  // Get single complaint
  getById: async (complaintId: string): Promise<Complaint> => {
    return fetchApi(`/complaints/${complaintId}`);
  },

  // File complaint (Citizen)
  create: async (data: {
    id: string;
    project_id: string;
    citizen_id: number;
    category: string;
    description: string;
  }): Promise<Complaint> => {
    return fetchApi('/complaints', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update complaint (Admin/Contractor)
  update: async (
    complaintId: string,
    data: Partial<{
      status: string;
      assigned_to: string;
      resolution_notes: string;
    }>
  ): Promise<Complaint> => {
    return fetchApi(`/complaints/${complaintId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// ============================================================================
// ANALYTICS API
// ============================================================================

export const analyticsApi = {
  // Get system statistics
  getStats: async (): Promise<AnalyticsStats> => {
    return fetchApi('/analytics/stats');
  },
};

// ============================================================================
// HEALTH CHECK
// ============================================================================

export const healthApi = {
  check: async (): Promise<{ status: string; timestamp: string }> => {
    return fetchApi('/health');
  },
};

// Export error class for error handling
export { ApiError };