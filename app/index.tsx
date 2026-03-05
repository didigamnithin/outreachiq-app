import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';

export default function Index() {
  const { user, loading } = useAuth();
  if (loading) return <View className="flex-1 items-center justify-center bg-[#020817]"><ActivityIndicator size="large" color="#3B82F6" /></View>;
  return user ? <Redirect href="/(tabs)" /> : <Redirect href="/auth/login" />;
}
