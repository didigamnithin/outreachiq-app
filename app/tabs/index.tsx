import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useCampaigns, useProspectStats } from '@/hooks/useOutreach';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: campaigns, isLoading, refetch } = useCampaigns(user?.id ?? '');
  const { data: stats } = useProspectStats(user?.id ?? '');

  return (
    <LinearGradient colors={['#020817', '#0D1117']} className="flex-1">
      <ScrollView
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#3B82F6" />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="pt-14 px-6 pb-6">
          <Text className="text-[#94A3B8] text-sm">Welcome back,</Text>
          <Text className="text-white text-2xl font-bold mt-1">
            {user?.user_metadata?.full_name?.split(' ')[0] ?? 'Founder'} 🚀
          </Text>
        </View>

        {/* Stats Row */}
        <View className="px-6 flex-row gap-3 mb-6">
          {[
            { label: 'Campaigns', value: campaigns?.length ?? 0, icon: 'megaphone', color: '#3B82F6' },
            { label: 'Sent', value: stats?.sent ?? 0, icon: 'send', color: '#10B981' },
            { label: 'Reply Rate', value: `${stats?.replyRate ?? 0}%`, icon: 'chatbubble', color: '#F59E0B' },
          ].map((stat) => (
            <View key={stat.label} className="flex-1 bg-[#0F172A] rounded-2xl p-4 items-center gap-1 border border-[#1E293B]">
              <Ionicons name={stat.icon as any} size={20} color={stat.color} />
              <Text className="text-white text-xl font-bold">{stat.value}</Text>
              <Text className="text-[#64748B] text-xs">{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* New Campaign CTA */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/compose')}
          className="mx-6 mb-6 bg-[#3B82F6] rounded-2xl p-5 flex-row items-center justify-between"
        >
          <View>
            <Text className="text-white font-bold text-lg">New Campaign</Text>
            <Text className="text-blue-200 text-sm mt-1">Generate personalized messages</Text>
          </View>
          <View className="bg-white/20 rounded-full p-3">
            <Ionicons name="add" size={24} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Campaigns */}
        <View className="px-6">
          <Text className="text-white text-lg font-bold mb-4">Active Campaigns</Text>
          {campaigns?.length === 0 ? (
            <View className="items-center py-12 bg-[#0F172A] rounded-2xl border border-[#1E293B]">
              <Ionicons name="megaphone-outline" size={48} color="#334155" />
              <Text className="text-white font-semibold mt-4">No campaigns yet</Text>
              <Text className="text-[#64748B] text-sm mt-2 text-center px-8">
                Create your first campaign and start generating personalized outreach
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {campaigns?.map((campaign) => (
                <TouchableOpacity
                  key={campaign.id}
                  onPress={() => router.push(`/campaign/${campaign.id}`)}
                  className="bg-[#0F172A] rounded-2xl p-4 border border-[#1E293B]"
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-white font-semibold">{campaign.name}</Text>
                    <View className={`px-2 py-1 rounded-full ${
                      campaign.status === 'active' ? 'bg-green-500/20' : 'bg-slate-500/20'
                    }`}>
                      <Text className={`text-xs font-medium capitalize ${
                        campaign.status === 'active' ? 'text-green-400' : 'text-slate-400'
                      }`}>{campaign.status}</Text>
                    </View>
                  </View>
                  <View className="flex-row gap-4">
                    <Text className="text-[#64748B] text-sm">
                      <Text className="text-white font-medium">{campaign.sent_count}</Text> sent
                    </Text>
                    <Text className="text-[#64748B] text-sm">
                      <Text className="text-white font-medium">{campaign.reply_count}</Text> replies
                    </Text>
                    <View className="flex-row items-center gap-1">
                      <Ionicons
                        name={campaign.channel === 'email' ? 'mail' : campaign.channel === 'linkedin' ? 'logo-linkedin' : 'logo-twitter'}
                        size={12}
                        color="#64748B"
                      />
                      <Text className="text-[#64748B] text-sm capitalize">{campaign.channel}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
