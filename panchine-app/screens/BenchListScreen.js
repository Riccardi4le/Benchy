import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { benchesAPI } from '../services/api';
import { COLORS } from '../App';

const TAGS = ['panoramica', 'parco', 'mare', 'montagna', 'città', 'tranquilla', 'romantica', 'storica'];

export default function BenchListScreen({ navigation }) {
  const [benches, setBenches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useFocusEffect(
    useCallback(() => {
      resetAndLoad();
    }, [search, selectedTag])
  );

  const resetAndLoad = async () => {
    setPage(1);
    setHasMore(true);
    setLoading(true);
    await fetchBenches(1, true);
  };

  const fetchBenches = async (pageNum = 1, reset = false) => {
    try {
      const params = { page: pageNum, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (selectedTag) params.tags = selectedTag;

      const res = await benchesAPI.getAll(params);
      const newBenches = res.data.benches;

      setBenches(reset ? newBenches : (prev) => [...prev, ...newBenches]);
      setHasMore(pageNum < res.data.pages);
    } catch (err) {
      console.error('Errore caricamento lista:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const loadMore = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchBenches(nextPage, false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    resetAndLoad();
  };

  const BenchItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('BenchDetail', { benchId: item._id })}
      activeOpacity={0.85}
    >
      {/* Foto */}
      <View style={styles.imageContainer}>
        {item.photos?.length > 0 ? (
          <Image source={{ uri: item.photos[0].url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.noPhoto]}>
            <Text style={{ fontSize: 40 }}>🪑</Text>
          </View>
        )}
        {item.photos?.length > 1 && (
          <View style={styles.photoBadge}>
            <Ionicons name="images" size={10} color={COLORS.white} />
            <Text style={styles.photoBadgeText}>{item.photos.length}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>

        {item.address ? (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={13} color={COLORS.textLight} />
            <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
          </View>
        ) : null}

        {item.description ? (
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        ) : null}

        {/* Tags */}
        {item.tags?.length > 0 && (
          <View style={styles.tagsRow}>
            {item.tags.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.row}>
            <Ionicons name="heart" size={14} color={COLORS.error} />
            <Text style={styles.likeCount}>{item.likesCount}</Text>
          </View>
          <Text style={styles.author}>@{item.author?.username}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Esplora Panchine</Text>

        {/* Barra di ricerca */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cerca per nome, luogo..."
            placeholderTextColor={COLORS.textLight}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtri tag */}
        <FlatList
          horizontal
          data={TAGS}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagFilters}
          renderItem={({ item: tag }) => (
            <TouchableOpacity
              style={[styles.filterTag, selectedTag === tag && styles.filterTagActive]}
              onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}
            >
              <Text style={[styles.filterTagText, selectedTag === tag && styles.filterTagTextActive]}>
                {tag}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Lista */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1, justifyContent: 'center' }} />
      ) : (
        <FlatList
          data={benches}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <BenchItem item={item} />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>Nessuna panchina trovata</Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator color={COLORS.primary} style={{ margin: 16 }} /> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.white, paddingTop: 52, paddingBottom: 8, paddingHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  tagFilters: { paddingVertical: 4, gap: 8 },
  filterTag: { paddingHorizontal: 14, paddingVertical: 6, backgroundColor: COLORS.background, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border },
  filterTagActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterTagText: { fontSize: 12, color: COLORS.textLight, fontWeight: '600' },
  filterTagTextActive: { color: COLORS.white },
  list: { padding: 12 },
  card: { backgroundColor: COLORS.white, borderRadius: 14, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 180 },
  noPhoto: { backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  photoBadge: { position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, gap: 3 },
  photoBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  info: { padding: 14 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  address: { fontSize: 12, color: COLORS.textLight, flex: 1 },
  description: { fontSize: 13, color: COLORS.textLight, marginTop: 4, lineHeight: 18 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: { backgroundColor: COLORS.primary + '18', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  likeCount: { fontSize: 13, color: COLORS.textLight, fontWeight: '600', marginLeft: 3 },
  author: { fontSize: 12, color: COLORS.textLight },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 15, color: COLORS.textLight, marginTop: 8 },
});
