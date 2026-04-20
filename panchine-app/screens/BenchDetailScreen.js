import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { benchesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../App';

const { width } = Dimensions.get('window');

export default function BenchDetailScreen({ route, navigation }) {
  const { benchId } = route.params;
  const { user } = useAuth();
  const [bench, setBench] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    loadBench();
  }, [benchId]);

  const loadBench = async () => {
    try {
      const res = await benchesAPI.getById(benchId);
      const b = res.data.bench;
      setBench(b);
      setLikeCount(b.likesCount);
      setLiked(b.likes?.some((id) => id === user?.id || id?._id === user?.id));
    } catch (err) {
      Alert.alert('Errore', 'Impossibile caricare la panchina');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);

    // Aggiornamento ottimistico
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((prev) => wasLiked ? prev - 1 : prev + 1);

    try {
      await benchesAPI.toggleLike(benchId);
    } catch (err) {
      // Rollback
      setLiked(wasLiked);
      setLikeCount((prev) => wasLiked ? prev + 1 : prev - 1);
      Alert.alert('Errore', 'Impossibile aggiornare il like');
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Elimina panchina',
      'Sei sicuro di voler eliminare questa panchina? L\'azione non è reversibile.',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
          style: 'destructive',
          onPress: async () => {
            try {
              await benchesAPI.delete(benchId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Errore', 'Impossibile eliminare la panchina');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const [lng, lat] = bench.location.coordinates;
  const isOwner = bench.author?._id === user?.id || bench.author?.id === user?.id;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Carosello foto */}
      {bench.photos?.length > 0 ? (
        <View>
          <FlatList
            data={bench.photos}
            keyExtractor={(_, i) => i.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              setActivePhoto(Math.round(e.nativeEvent.contentOffset.x / width));
            }}
            renderItem={({ item }) => (
              <Image source={{ uri: item.url }} style={styles.photo} />
            )}
          />
          {bench.photos.length > 1 && (
            <View style={styles.dotRow}>
              {bench.photos.map((_, i) => (
                <View key={i} style={[styles.dot, i === activePhoto && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noPhotoContainer}>
          <Text style={{ fontSize: 80 }}>🪑</Text>
        </View>
      )}

      {/* Contenuto */}
      <View style={styles.content}>
        {/* Titolo + Like */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{bench.title}</Text>
          <TouchableOpacity
            style={[styles.likeBtn, liked && styles.likeBtnActive]}
            onPress={handleLike}
            disabled={likeLoading}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? COLORS.white : COLORS.error} />
            <Text style={[styles.likeCount, liked && { color: COLORS.white }]}>{likeCount}</Text>
          </TouchableOpacity>
        </View>

        {/* Autore */}
        <View style={styles.authorRow}>
          <Ionicons name="person-circle-outline" size={18} color={COLORS.textLight} />
          <Text style={styles.authorText}>Aggiunta da @{bench.author?.username}</Text>
        </View>

        {/* Indirizzo */}
        {bench.address ? (
          <View style={styles.infoRow}>
            <Ionicons name="location" size={16} color={COLORS.primary} />
            <Text style={styles.infoText}>{bench.address}</Text>
          </View>
        ) : null}

        {/* Tags */}
        {bench.tags?.length > 0 && (
          <View style={styles.tagsRow}>
            {bench.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Descrizione */}
        {bench.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descrizione</Text>
            <Text style={styles.description}>{bench.description}</Text>
          </View>
        ) : null}

        {/* Mini mappa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Posizione</Text>
          <MapView
            style={styles.miniMap}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            <Marker coordinate={{ latitude: lat, longitude: lng }}>
              <View style={styles.pin}>
                <Text>🪑</Text>
              </View>
            </Marker>
          </MapView>
          <Text style={styles.coords}>
            {lat.toFixed(6)}, {lng.toFixed(6)}
          </Text>
        </View>

        {/* Azioni proprietario */}
        {isOwner && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            <Text style={styles.deleteBtnText}>Elimina panchina</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  photo: { width, height: 280, resizeMode: 'cover' },
  noPhotoContainer: { height: 220, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  dotRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 8, gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.primary, width: 18 },
  content: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, padding: 24, paddingBottom: 40 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, flex: 1, marginRight: 12 },
  likeBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, gap: 4, borderWidth: 1.5, borderColor: COLORS.error },
  likeBtnActive: { backgroundColor: COLORS.error, borderColor: COLORS.error },
  likeCount: { fontSize: 14, fontWeight: '700', color: COLORS.error },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  authorText: { fontSize: 13, color: COLORS.textLight },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  infoText: { fontSize: 14, color: COLORS.text, flex: 1 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  tag: { backgroundColor: COLORS.primary + '20', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  description: { fontSize: 14, color: COLORS.textLight, lineHeight: 22 },
  miniMap: { height: 160, borderRadius: 12, overflow: 'hidden' },
  pin: { backgroundColor: COLORS.white, borderRadius: 16, padding: 6, borderWidth: 2, borderColor: COLORS.primary },
  coords: { fontSize: 11, color: COLORS.textLight, marginTop: 6, textAlign: 'center' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 32, padding: 14, borderWidth: 1.5, borderColor: COLORS.error, borderRadius: 12, gap: 8 },
  deleteBtnText: { color: COLORS.error, fontWeight: '700', fontSize: 14 },
});
