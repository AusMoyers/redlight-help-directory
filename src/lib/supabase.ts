import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://f0ab70299aa6276dbad53414f4d7ce63a2d767e2.supabase.co';
const supabaseKey = 'sbp_f0ab70299aa6276dbad53414f4d7ce63a2d767e2';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database types
export interface Business {
  id: string;
  post_title: string;
  post_content: string;
  street: string;
  street2?: string;
  city: string;
  region: string;
  country: string;
  zip: string;
  latitude: number;
  longitude: number;
  phone: string;
  email?: string;
  website?: string;
  twitter?: string;
  facebook?: string;
  video?: string;
  special_offers?: string;
  business_hours?: string;
  claimed: boolean;
  price?: string;
  post_images?: string;
  google_maps_url?: string;
  created_at: string;
  updated_at: string;
}

export interface SearchFilters {
  state?: string;
  city?: string;
  service_type?: string;
  use_case?: string;
  price_range?: string;
  amenities?: string[];
}

// Database functions
export async function getAllBusinesses(): Promise<Business[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .order('post_title');
  
  if (error) {
    console.error('Error fetching businesses:', error);
    return [];
  }
  
  return data || [];
}

export async function getBusinessesByState(state: string): Promise<Business[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('region', state)
    .order('city, post_title');
  
  if (error) {
    console.error('Error fetching businesses by state:', error);
    return [];
  }
  
  return data || [];
}

export async function getBusinessesByCity(state: string, city: string): Promise<Business[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('region', state)
    .eq('city', city)
    .order('post_title');
  
  if (error) {
    console.error('Error fetching businesses by city:', error);
    return [];
  }
  
  return data || [];
}

export async function getBusinessById(id: string): Promise<Business | null> {
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching business by ID:', error);
    return null;
  }
  
  return data;
}

export async function searchBusinesses(query: string, filters?: SearchFilters): Promise<Business[]> {
  let supabaseQuery = supabase
    .from('businesses')
    .select('*');
  
  // Apply text search
  if (query) {
    supabaseQuery = supabaseQuery.or(`post_title.ilike.%${query}%,city.ilike.%${query}%,region.ilike.%${query}%`);
  }
  
  // Apply filters
  if (filters?.state) {
    supabaseQuery = supabaseQuery.eq('region', filters.state);
  }
  
  if (filters?.city) {
    supabaseQuery = supabaseQuery.eq('city', filters.city);
  }
  
  if (filters?.price_range) {
    // This would need to be implemented based on your price data structure
    // For now, we'll skip this filter
  }
  
  const { data, error } = await supabaseQuery.order('post_title');
  
  if (error) {
    console.error('Error searching businesses:', error);
    return [];
  }
  
  return data || [];
}

export async function getUniqueStates(): Promise<string[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('region')
    .not('region', 'is', null);
  
  if (error) {
    console.error('Error fetching states:', error);
    return [];
  }
  
  const uniqueStates = [...new Set(data?.map(item => item.region) || [])];
  return uniqueStates.sort();
}

export async function getCitiesByState(state: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('businesses')
    .select('city')
    .eq('region', state)
    .not('city', 'is', null);
  
  if (error) {
    console.error('Error fetching cities:', error);
    return [];
  }
  
  const uniqueCities = [...new Set(data?.map(item => item.city) || [])];
  return uniqueCities.sort();
}
