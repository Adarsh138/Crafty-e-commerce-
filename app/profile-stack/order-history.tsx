

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

// Order ka data structure
interface Order {
  id: number;
  user_id?: string | null; // optional, depends on your schema
  total_amount: number;
  created_at: string;
  status: string;
}

// ----------------------------------------------------
// Order Card Component (Clickable)
// ----------------------------------------------------
const OrderCard = ({ order }: { order: Order }) => {
  const router = useRouter();

  const handleViewDetails = () => {
    // navigate to dynamic route (ensure route exists)
    router.push(`/profile-stack/order/${order.id}`);
  };

  // Map status to a color (keeps UI logic in one place)
  const statusColor = order.status === 'Delivered' ? styles.statusGreen : styles.statusOrange;

  // Format date/time
  const createdAt = new Date(order.created_at);
  const formattedDate = createdAt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>Order #{order.id}</Text>
        <Text style={[styles.orderStatus, statusColor]}>{order.status}</Text>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.amount}>₹ {Number(order.total_amount).toLocaleString('en-IN')}</Text>
        <Text style={styles.dateText}>Ordered on: {formattedDate}</Text>
      </View>

      <TouchableOpacity onPress={handleViewDetails} style={styles.detailsBtn}>
        <Text style={styles.detailsText}>View Details</Text>
      </TouchableOpacity>
    </View>
  );
};

// ----------------------------------------------------
// Main Order History Screen
// ----------------------------------------------------
export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      // get current user
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const user = userData?.user;
      if (!user) {
        // Not signed in — send to welcome/login
        router.replace('/welcome');
        return;
      }

      // Query orders for current user (assumes orders.user_id exists)
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setOrders((data as Order[]) || []);
    } catch (err: any) {
      console.error('fetchOrders error', err);
      Alert.alert('Error', err?.message ?? 'Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      // Reuse same fetch logic but avoid toggling the loading overlay
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const user = userData?.user;
      if (!user) {
        router.replace('/welcome');
        return;
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders((data as Order[]) || []);
    } catch (err: any) {
      console.error('refresh error', err);
      Alert.alert('Error', err?.message ?? 'Failed to refresh orders.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Fetching orders...</Text>
      </View>
    );
  }

  const ListEmpty = () => (
    <View style={styles.emptyWrap}>
      <Ionicons name="receipt-outline" size={60} color="#9ca3af" />
      <Text style={styles.emptyTitle}>No Orders Yet</Text>
      <Text style={styles.emptySub}>
        Your order history will appear here after your first purchase.
      </Text>
      <TouchableOpacity
        style={styles.browseBtn}
        onPress={() => router.push('/')}
      >
        <Text style={styles.browseBtnText}>Browse Products</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order History</Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <OrderCard order={item} />}
        contentContainerStyle={orders.length === 0 ? { flexGrow: 1 } : { padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={ListEmpty}
        // optional: improve UX by keeping list scrollable even when empty
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#111827' },

  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  loadingText: { marginTop: 12, color: '#6b7280' },

  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e6e6e6' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  orderId: { fontSize: 13, fontWeight: '700', color: '#6b7280' },
  orderStatus: { fontSize: 13, fontWeight: '800' },
  statusGreen: { color: '#16a34a' },
  statusOrange: { color: '#f97316' },

  cardBody: { paddingTop: 10 },
  amount: { fontSize: 20, fontWeight: '900', color: '#111827' },
  dateText: { fontSize: 12, color: '#9ca3af', marginTop: 6 },

  detailsBtn: { marginTop: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#3b82f6', borderRadius: 10, alignItems: 'center' },
  detailsText: { color: '#3b82f6', fontWeight: '700' },

  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { marginTop: 12, fontSize: 20, fontWeight: '800', color: '#6b7280' },
  emptySub: { marginTop: 8, color: '#9ca3af', textAlign: 'center' },
  browseBtn: { marginTop: 16, paddingVertical: 10, paddingHorizontal: 18, backgroundColor: '#3b82f6', borderRadius: 10 },
  browseBtnText: { color: '#fff', fontWeight: '700' },
});
