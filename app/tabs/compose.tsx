import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { generateOutreachMessage, ProspectInput } from '@/services/openai';
import { useAuth } from '@/hooks/useAuth';

type Channel = 'email' | 'linkedin' | 'twitter';
type Tone = 'professional' | 'casual' | 'friendly';

const CHANNELS: { id: Channel; label: string; icon: string }[] = [
  { id: 'email', label: 'Email', icon: 'mail' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'logo-linkedin' },
  { id: 'twitter', label: 'Twitter/X', icon: 'logo-twitter' },
];

const TONES: { id: Tone; label: string }[] = [
  { id: 'professional', label: 'Professional' },
  { id: 'casual', label: 'Casual' },
  { id: 'friendly', label: 'Friendly' },
];

export default function Compose() {
  const { user } = useAuth();
  const [channel, setChannel] = useState<Channel>('email');
  const [tone, setTone] = useState<Tone>('professional');
  const [prospectData, setProspectData] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    company: '',
    recentActivity: '',
  });
  const [senderData, setSenderData] = useState({
    senderName: user?.user_metadata?.full_name ?? '',
    senderCompany: '',
    senderValueProp: '',
  });
  const [generated, setGenerated] = useState<{ subject?: string; body: string; followUps: string[]; estimatedReplyRate: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!prospectData.firstName || !prospectData.company || !senderData.senderValueProp) {
      Alert.alert('Missing fields', 'Please fill in prospect name, company, and your value proposition.');
      return;
    }

    setLoading(true);
    try {
      const input: ProspectInput = {
        ...prospectData,
        ...senderData,
        channel,
        tone,
      };
      const result = await generateOutreachMessage(input);
      setGenerated(result);
    } catch (err: any) {
      Alert.alert('Generation failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    await Clipboard.setStringAsync(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <LinearGradient colors={['#020817', '#0D1117']} className="flex-1">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="pt-14 px-6 pb-6">
          <Text className="text-white text-2xl font-bold">Compose Outreach</Text>
          <Text className="text-[#94A3B8] mt-1">AI-personalized messages in seconds</Text>
        </View>

        <View className="px-6 gap-5">
          {/* Channel Selector */}
          <View className="gap-2">
            <Text className="text-[#94A3B8] text-sm font-medium">Channel</Text>
            <View className="flex-row gap-2">
              {CHANNELS.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setChannel(c.id)}
                  className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                    channel === c.id ? 'bg-[#3B82F6] border-[#3B82F6]' : 'border-[#1E293B]'
                  }`}
                >
                  <Ionicons name={c.icon as any} size={16} color={channel === c.id ? '#fff' : '#64748B'} />
                  <Text className={channel === c.id ? 'text-white text-sm font-medium' : 'text-[#64748B] text-sm'}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tone Selector */}
          <View className="gap-2">
            <Text className="text-[#94A3B8] text-sm font-medium">Tone</Text>
            <View className="flex-row gap-2">
              {TONES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setTone(t.id)}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    tone === t.id ? 'bg-[#0F172A] border-[#3B82F6]' : 'border-[#1E293B]'
                  }`}
                >
                  <Text className={tone === t.id ? 'text-[#3B82F6] text-sm font-medium' : 'text-[#64748B] text-sm'}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Prospect Info */}
          <View className="bg-[#0F172A] rounded-2xl p-4 gap-3 border border-[#1E293B]">
            <Text className="text-white font-semibold">👤 Prospect Info</Text>
            <View className="flex-row gap-3">
              <TextInput
                value={prospectData.firstName}
                onChangeText={(v) => setProspectData((p) => ({ ...p, firstName: v }))}
                placeholder="First name"
                placeholderTextColor="#334155"
                className="flex-1 bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
              />
              <TextInput
                value={prospectData.lastName}
                onChangeText={(v) => setProspectData((p) => ({ ...p, lastName: v }))}
                placeholder="Last name"
                placeholderTextColor="#334155"
                className="flex-1 bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
              />
            </View>
            <TextInput
              value={prospectData.jobTitle}
              onChangeText={(v) => setProspectData((p) => ({ ...p, jobTitle: v }))}
              placeholder="Job title (e.g. Head of Marketing)"
              placeholderTextColor="#334155"
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
            <TextInput
              value={prospectData.company}
              onChangeText={(v) => setProspectData((p) => ({ ...p, company: v }))}
              placeholder="Company name"
              placeholderTextColor="#334155"
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
            <TextInput
              value={prospectData.recentActivity}
              onChangeText={(v) => setProspectData((p) => ({ ...p, recentActivity: v }))}
              placeholder="Recent activity (e.g. just raised Series A, posted about X)"
              placeholderTextColor="#334155"
              multiline
              numberOfLines={2}
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
          </View>

          {/* Sender Info */}
          <View className="bg-[#0F172A] rounded-2xl p-4 gap-3 border border-[#1E293B]">
            <Text className="text-white font-semibold">🏢 Your Info</Text>
            <TextInput
              value={senderData.senderName}
              onChangeText={(v) => setSenderData((s) => ({ ...s, senderName: v }))}
              placeholder="Your name"
              placeholderTextColor="#334155"
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
            <TextInput
              value={senderData.senderCompany}
              onChangeText={(v) => setSenderData((s) => ({ ...s, senderCompany: v }))}
              placeholder="Your company"
              placeholderTextColor="#334155"
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
            <TextInput
              value={senderData.senderValueProp}
              onChangeText={(v) => setSenderData((s) => ({ ...s, senderValueProp: v }))}
              placeholder="What you offer (e.g. We help SaaS companies reduce churn by 30%)"
              placeholderTextColor="#334155"
              multiline
              numberOfLines={2}
              className="bg-[#020817] border border-[#1E293B] rounded-xl px-3 py-3 text-white"
            />
          </View>

          {/* Generate Button */}
          <TouchableOpacity
            onPress={handleGenerate}
            disabled={loading}
            className="bg-[#3B82F6] rounded-2xl py-4 items-center"
          >
            {loading ? (
              <View className="flex-row items-center gap-2">
                <ActivityIndicator color="#fff" size="small" />
                <Text className="text-white font-semibold">Writing your message...</Text>
              </View>
            ) : (
              <View className="flex-row items-center gap-2">
                <Ionicons name="sparkles" size={20} color="#fff" />
                <Text className="text-white text-lg font-semibold">Generate Message</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Generated Message */}
          {generated && (
            <View className="gap-4">
              {/* Reply Rate Badge */}
              <View className="flex-row items-center gap-2 bg-green-500/10 rounded-xl p-3">
                <Ionicons name="trending-up" size={16} color="#10B981" />
                <Text className="text-green-400 text-sm font-medium">
                  Estimated reply rate: {generated.estimatedReplyRate}%
                </Text>
              </View>

              {/* Subject Line */}
              {generated.subject && (
                <View className="bg-[#0F172A] rounded-2xl p-4 border border-[#1E293B]">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-[#94A3B8] text-sm font-medium">Subject Line</Text>
                    <TouchableOpacity onPress={() => copyToClipboard(generated.subject!, -1)}>
                      <Ionicons name={copiedIndex === -1 ? 'checkmark' : 'copy'} size={16} color="#3B82F6" />
                    </TouchableOpacity>
                  </View>
                  <Text className="text-white">{generated.subject}</Text>
                </View>
              )}

              {/* Main Message */}
              <View className="bg-[#0F172A] rounded-2xl p-4 border border-[#1E293B]">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-[#94A3B8] text-sm font-medium">Message</Text>
                  <TouchableOpacity onPress={() => copyToClipboard(generated.body, 0)}>
                    <Ionicons name={copiedIndex === 0 ? 'checkmark' : 'copy'} size={16} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                <Text className="text-white leading-relaxed">{generated.body}</Text>
              </View>

              {/* Follow-ups */}
              {generated.followUps.map((followUp, i) => (
                <View key={i} className="bg-[#0F172A] rounded-2xl p-4 border border-[#1E293B]">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-[#94A3B8] text-sm font-medium">Follow-up {i + 1}</Text>
                    <TouchableOpacity onPress={() => copyToClipboard(followUp, i + 1)}>
                      <Ionicons name={copiedIndex === i + 1 ? 'checkmark' : 'copy'} size={16} color="#3B82F6" />
                    </TouchableOpacity>
                  </View>
                  <Text className="text-white leading-relaxed">{followUp}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
