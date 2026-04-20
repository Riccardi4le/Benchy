import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { benchesAPI } from '../services/api';
import { COLORS } from '../App';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [myBenches, setMyBenches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('mine'); // 'mine' | 'favorites'

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const res = await benchesAPI.getByUser(user.id);
      setMyBenches(res.data.benches);
    } catch (err) {
      console.error('Errore caricamento panchine utente:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Sei sicuro di voler uscire?', [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Esci', style: 'destructive', onPress: logout },
    ]);
  };

  const BenchCard = ({ item }) => (
    <TouchableOpacity
      style={styles.benchCard}
      onPress={() => navigation.navigate('BenchDetail', { benchId: item._id })}
    >
      {item.photos?.length > 0 ? (
        <Image source={{ uri: item.photos[0].url }} style={styles.benchThumb} />
      ) : (
        <View style={[styles.benchThumb, styles.noPhoto]}>
          <Text style={styles.noPhotoEmoji}>🪑</Text>
        </View>
      )}
      <View style={styles.benchInfo}>
        <Text style={styles.benchTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.benchMeta}>
          <Ionicons name="heart" size={14} color={COLORS.error} />
          <Text style={styles.benchMetaText}>{item.likesCount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const favoriteBenches = user?.favorites || [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
    >
      {/* Header profilo */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {user?.username?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.username}>@{user?.username}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{myBenches.length}</Text>
            <Text style={styles.statLabel}>Panchine</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{favoriteBenches.length}</Text>
            <Text style={styles.statLabel}>Preferite</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={COLORS.error} />
          <Text style={styles.logoutText}>Esci</Text>
        </TouchableOpacity>
      </View>

      {/* Tab selector */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'mine' && styles.tabActive]}
          onPress={() => setActiveTab('mine')}
        >
          <Ionicons name="grid-outline" size={18} color={activeTab === 'mine' ? COLORS.primary : COLORS.textLight} />
          <Text style={[styles.tabText, activeTab === 'mine' && styles.tabTextActive]}>Le mie</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'favorites' && styles.tabActive]}
          onPress={() => setActiveTab('favorites')}
        >
          <Ionicons name="heart-outline" size={18} color={activeTab === 'favorites' ? COLORS.primary : COLORS.textLight} />
          <Text style={[styles.tabText, activeTab === 'favorites' && styles.tabTextActive]}>Preferite</Text>
        </TouchableOpacity>
      </View>

      {/* Lista panchine */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <View style={styles.grid}>
          {activeTab === 'mine' ? (
            myBenches.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>🪑</Text>
                <Text style={styles.emptyText}>Non hai ancora aggiunto panchine</Text>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => navigation.navigate('Add')}
                >
                  <Text style={styles.addBtnText}>Aggiungi la prima</Text>
                </TouchableOpacity>
              </View>
            ) : (
              myBenches.map((bench) => <BenchCard key={bench._id} item={bench} />)
            )
          ) : (
            favoriteBenches.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>💚</Text>
                <Text style={styles.emptyText}>Non hai ancora nessuna panchina preferita</Text>
              </View>
            ) : (
              favoriteBenches.map((bench) => <BenchCard key={bench._id || bench} item={bench} />)
            )
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.white, alignItems: 'center', paddingTop: 60, paddingBottom: 24, paddingHorizontal: 24 },
  avatarContainer: { marginBottom: 12 },
  avatar: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: COLORS.primary },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 36, color: COLORS.white, fontWeight: '700' },
  username: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  bio: { fontSize: 14, color: COLORS.text, marginTop: 8, textAlign: 'center', fontStyle: 'italic' },
  statsRow: { flexDirection: 'row', marginTop: 20, backgroundColor: COLORS.background, borderRadius: 12, padding: 16, width: '100%', justifyContent: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: COLORS.border },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 16, padding: 8 },
  logoutText: { color: COLORS.error, marginLeft: 4, fontWeight: '600' },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, marginTop: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontWeight: '700' },
  grid: { padding: 12 },
  benchCard: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: 12, marginBottom: 10, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6 },
  benchThumb: { width: 80, height: 80 },
  noPhoto: { backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  noPhotoEmoji: { fontSize: 28 },
  benchInfo: { flex: 1, padding: 12, justifyContent: 'center' },
  benchTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  benchMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  benchMetaText: { fontSize: 13, color: COLORS.textLight },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: COLORS.textLight, textAlign: 'center' },
  addBtn: { marginTop: 16, backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  addBtnText: { color: COLORS.white, fontWeight: '700' },
});
