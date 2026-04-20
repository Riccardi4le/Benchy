import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Animated,
} from 'react-native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { benchesAPI } from '../services/api';
import { COLORS } from '../App';

const INITIAL_REGION = {
  latitude: 41.9028,   // Roma come default
  longitude: 12.4964,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [benches, setBenches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedBench, setSelectedBench] = useState(null);
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadBenches();
    requestLocation();
  }, []);

  const loadBenches = async () => {
    try {
      const res = await benchesAPI.getMap();
      setBenches(res.data.benches);
    } catch (err) {
      console.error('Errore caricamento mappa:', err);
      Alert.alert('Errore', 'Impossibile caricare le panchine');
    } finally {
      setLoading(false);
    }
  };

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    const location = await Location.getCurrentPositionAsync({});
    const coords = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
    setUserLocation(coords);

    // Centra la mappa sulla posizione dell'utente
    mapRef.current?.animateToRegion({
      ...coords,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    }, 800);
  };

  const goToMyLocation = () => {
    if (!userLocation) {
      requestLocation();
      return;
    }
    mapRef.current?.animateToRegion({
      ...userLocation,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    }, 600);
  };

  const handleMarkerPress = (bench) => {
    setSelectedBench(bench);
    Animated.spring(cardAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  const hideCard = () => {
    Animated.timing(cardAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setSelectedBench(null);
    });
  };

  const openDetail = () => {
    if (selectedBench) {
      hideCard();
      navigation.navigate('BenchDetail', { benchId: selectedBench._id });
    }
  };

  const cardTranslateY = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [200, 0],
  });

  return (
    <View style={styles.container}>
      {/* Mappa */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={hideCard}
      >
        {benches.map((bench) => {
          const [lng, lat] = bench.location.coordinates;
          return (
            <Marker
              key={bench._id}
              coordinate={{ latitude: lat, longitude: lng }}
              onPress={() => handleMarkerPress(bench)}
            >
              {/* Pin personalizzato */}
              <View style={[styles.pin, selectedBench?._id === bench._id && styles.pinSelected]}>
                <Text style={styles.pinEmoji}>🪑</Text>
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Header overlay */}
      <View style={styles.headerOverlay}>
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>🪑 Panchine</Text>
          <Text style={styles.headerCount}>{benches.length} in zona</Text>
        </View>
      </View>

      {/* Pulsante posizione */}
      <TouchableOpacity style={styles.locationBtn} onPress={goToMyLocation}>
        <Ionicons name="locate" size={22} color={COLORS.primary} />
      </TouchableOpacity>

      {/* Loading overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Caricamento panchine...</Text>
        </View>
      )}

      {/* Card preview panchina selezionata */}
      {selectedBench && (
        <Animated.View style={[styles.previewCard, { transform: [{ translateY: cardTranslateY }] }]}>
          <TouchableOpacity style={styles.previewContent} onPress={openDetail} activeOpacity={0.9}>
            {selectedBench.photos?.length > 0 ? (
              <Image source={{ uri: selectedBench.photos[0].url }} style={styles.previewImage} />
            ) : (
              <View style={[styles.previewImage, styles.noPhoto]}>
                <Text style={{ fontSize: 36 }}>🪑</Text>
              </View>
            )}
            <View style={styles.previewInfo}>
              <Text style={styles.previewTitle} numberOfLines={2}>{selectedBench.title}</Text>
              <View style={styles.previewMeta}>
                <Ionicons name="heart" size={14} color={COLORS.error} />
                <Text style={styles.previewMetaText}>{selectedBench.likesCount} like</Text>
                {selectedBench.tags?.length > 0 && (
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{selectedBench.tags[0]}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.previewCta}>Tocca per i dettagli →</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeCard} onPress={hideCard}>
            <Ionicons name="close" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  headerOverlay: { position: 'absolute', top: 52, left: 16, right: 16 },
  headerCard: { backgroundColor: COLORS.white, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  headerCount: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  locationBtn: { position: 'absolute', bottom: 160, right: 16, backgroundColor: COLORS.white, borderRadius: 50, width: 48, height: 48, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, elevation: 5 },
  pin: { backgroundColor: COLORS.white, borderRadius: 20, padding: 6, borderWidth: 2, borderColor: COLORS.primary, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, elevation: 4 },
  pinSelected: { borderColor: COLORS.accent, transform: [{ scale: 1.2 }] },
  pinEmoji: { fontSize: 20 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.85)', justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: COLORS.textLight, fontSize: 14 },
  previewCard: { position: 'absolute', bottom: 80, left: 16, right: 16, backgroundColor: COLORS.white, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, elevation: 8, overflow: 'hidden' },
  previewContent: { flexDirection: 'row' },
  previewImage: { width: 100, height: 100 },
  noPhoto: { backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  previewInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  previewTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  previewMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  previewMetaText: { fontSize: 13, color: COLORS.textLight },
  tag: { backgroundColor: COLORS.primary + '22', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  previewCta: { fontSize: 12, color: COLORS.primary, fontWeight: '600', marginTop: 6 },
  closeCard: { position: 'absolute', top: 8, right: 8, padding: 4 },
});
