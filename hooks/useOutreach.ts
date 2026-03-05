import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/services/supabase';
import { generateOutreachMessage, ProspectInput, GeneratedMessage } from '@/services/openai';

export interface Campaign {
  id: string;
  user_id: string;
  name: string;
  channel: 'email' | 'linkedin' | 'twitter';
  tone: 'professional' | 'casual' | 'friendly';
  sender_name: string;
  sender_company: string;
  value_proposition: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  prospect_count: number;
  sent_count: number;
  reply_count: number;
  created_at: string;
}

export interface Prospect {
  id: string;
  campaign_id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  company: string;
  company_description?: string;
  email?: string;
  linkedin_url?: string;
  recent_activity?: string;
  status: 'pending' | 'sent' | 'replied' | 'bounced' | 'opted_out';
  generated_message?: GeneratedMessage;
  sent_at?: string;
  replied_at?: string;
}

export function useCampaigns(userId: string) {
  return useQuery({
    queryKey: ['campaigns', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Campaign[];
    },
    enabled: !!userId,
  });
}

export function useCampaign(campaignId: string) {
  return useQuery({
    queryKey: ['campaign', campaignId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, prospects(*)')
        .eq('id', campaignId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!campaignId,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaign: Omit<Campaign, 'id' | 'created_at' | 'prospect_count' | 'sent_count' | 'reply_count'>) => {
      const { data, error } = await supabase
        .from('campaigns')
        .insert({ ...campaign, prospect_count: 0, sent_count: 0, reply_count: 0 })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns', variables.user_id] });
    },
  });
}

export function useGenerateMessage() {
  return useMutation({
    mutationFn: async ({
      prospectId,
      prospectInput,
    }: {
      prospectId: string;
      prospectInput: ProspectInput;
    }): Promise<GeneratedMessage> => {
      const message = await generateOutreachMessage(prospectInput);

      // Save generated message to prospect
      const { error } = await supabase
        .from('prospects')
        .update({ generated_message: message })
        .eq('id', prospectId);

      if (error) throw error;
      return message;
    },
  });
}

export function useProspectStats(userId: string) {
  return useQuery({
    queryKey: ['prospect-stats', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('sent_count, reply_count')
        .eq('user_id', userId);

      if (error) throw error;

      const totals = data.reduce(
        (acc, c) => ({
          sent: acc.sent + (c.sent_count ?? 0),
          replies: acc.replies + (c.reply_count ?? 0),
        }),
        { sent: 0, replies: 0 }
      );

      return {
        ...totals,
        replyRate: totals.sent > 0 ? ((totals.replies / totals.sent) * 100).toFixed(1) : '0',
      };
    },
    enabled: !!userId,
  });
}
