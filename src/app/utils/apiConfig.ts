// API Configuration
// Use environment variable or fallback based on network mode
import { API_BASE_URL as CONFIG_API_URL, IS_DEVNET } from './networkConfig';

export const API_BASE_URL = CONFIG_API_URL;

// Helper function to build full API URL
export const getApiUrl = (endpoint: string): string => {
  // Remove leading slash if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${API_BASE_URL}/${cleanEndpoint}`;
};

// Server-side API URL (for API routes)
export const getServerApiUrl = (endpoint: string): string => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${API_BASE_URL}/${cleanEndpoint}`;
};

// API configuration will be logged by ConfigValidator component
