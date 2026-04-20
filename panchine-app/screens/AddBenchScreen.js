import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { benchesAPI } from '../services/api';
import { COLORS } from '../App';

const TAGS = ['panoramica', 'parco', 'mare', 'montagna', 'città', 'tranquilla', 'romantica', 'storica'];

export default function AddBenchScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [photos, setPhotos] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Serve accesso alla galleria per caricare foto');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5,
    });

    if (!result.canceled) {
      const newPhotos = result.assets.map((a) => a.uri);
      setPhotos((prev) => [...prev, ...newPhotos].slice(0, 5));
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Serve accesso alla fotocamera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotos((prev) => [...prev, result.assets[0].uri].slice(0, 5));
    }
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const getMyLocation = async () => {
    setGpsLoading(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Serve accesso alla posizione GPS');
      setGpsLoading(false);
      return;
    }

    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    setLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });

    // Geocoding inverso per indirizzo
    try {
      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (geo[0]) {
        const g = geo[0];
        const parts = [g.street, g.streetNumber, g.city].filter(Boolean);
        setAddress(parts.join(', '));
      }
    } catch {}

    setGpsLoading(false);
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Errore', 'Inserisci un titolo per la panchina');
      return;
    }
    if (!location) {
      Alert.alert('Errore', 'Imposta la posizione della panchina');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('address', address.trim());
      formData.append('latitude', location.latitude.toString());
      formData.append('longitude', location.longitude.toString());
      selectedTags.forEach((tag) => formData.append('tags', tag));

      photos.forEach((uri, index) => {
        formData.append('photos', {
          uri,
          type: 'image/jpeg',
          name: `photo_${index}.jpg`,
        });
      });

      await benchesAPI.create(formData);

      Alert.alert('Ottimo! 🎉', 'Panchina aggiunta con successo!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setTitle('');
            setDescription('');
            setAddress('');
            setPhotos([]);
            setSelectedTags([]);
            setLocation(null);
            navigation.navigate('List');
          },
        },
      ]);
    } catch (err) {
      const message = err.response?.data?.message || 'Errore durante il caricamento';
      Alert.alert('Errore', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Nuova Panchina 🪑</Text>
          <Text style={styles.headerSub}>Condividi la tua panchina preferita</Text>
        </View>

        {/* Foto */}
        <View style={styles.section}>
          <Text style={styles.label}>Foto <Text style={styles.optional}>(opzionale, max 5)</Text></Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
            {/* Pulsante aggiungi */}
            <TouchableOpacity style={styles.addPhotoBtn} onPress={() =>
              Alert.alert('Aggiungi foto', '', [
                { text: 'Fotocamera', onPress: takePhoto },
                { text: 'Galleria', onPress: pickImages },
                { text: 'Annulla', style: 'cancel' },
              ])
            }>
              <Ionicons name="camera-outline" size={28} color={COLORS.primary} />
              <Text style={styles.addPhotoText}>Aggiungi</Text>
            </TouchableOpacity>

            {/* Anteprime */}
            {photos.map((uri, i) => (
              <View key={i} style={styles.photoPreview}>
                <Image source={{ uri }} style={styles.previewImg} />
                <TouchableOpacity style={styles.removePhotoBtn} onPress={() => removePhoto(i)}>
                  <Ionicons name="close-circle" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Titolo */}
        <View style={styles.section}>
          <Text style={styles.label}>Titolo *</Text>
          <TextInput
            style={styles.input}
            placeholder="Es. Panchina con vista sul mare..."
            placeholderTextColor={COLORS.textLight}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Descrizione */}
        <View style={styles.section}>
          <Text style={styles.label}>Descrizione <Text style={styles.optional}>(opzionale)</Text></Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descrivi questa panchina speciale..."
            placeholderTextColor={COLORS.textLight}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            maxLength={500}
          />
          <Text style={styles.charCount}>{description.length}/500</Text>
        </View>

        {/* Posizione GPS */}
        <View style={styles.section}>
          <Text style={styles.label}>Posizione *</Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={getMyLocation} disabled={gpsLoading}>
            {gpsLoading ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons name="locate" size={20} color={COLORS.primary} />
            )}
            <Text style={styles.gpsBtnText}>
              {location ? 'Aggiorna posizione GPS' : 'Usa la mia posizione GPS'}
            </Text>
          </TouchableOpacity>

          {location && (
            <MapView
              style={styles.miniMap}
              provider={PROVIDER_GOOGLE}
              initialRegion={{ ...location, latitudeDelta: 0.004, longitudeDelta: 0.004 }}
              onPress={(e) => setLocation(e.nativeEvent.coordinate)}
            >
              <Marker coordinate={location} draggable onDragEnd={(e) => setLocation(e.nativeEvent.coordinate)}>
                <View style={styles.pin}><Text>🪑</Text></View>
              </Marker>
            </MapView>
          )}

          <TextInput
            style={[styles.input, { marginTop: 8 }]}
            placeholder="Indirizzo (compilato automaticamente dal GPS)"
            placeholderTextColor={COLORS.textLight}
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Text style={styles.label}>Tag <Text style={styles.optional}>(opzionale)</Text></Text>
          <View style={styles.tagsWrap}>
            {TAGS.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[styles.tagBtn, selectedTags.includes(tag) && styles.tagBtnActive]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.tagBtnText, selectedTags.includes(tag) && styles.tagBtnTextActive]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Pulsante invia */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={COLORS.white} />
              <Text style={styles.submitBtnText}>Pubblica panchina</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 40 },
  header: { paddingTop: 36, paddingBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 14, color: COLORS.textLight, marginTop: 4 },
  section: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  optional: { fontWeight: '400', color: COLORS.textLight },
  input: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.text },
  textArea: { height: 100, textAlignVertical: 'top' },
  charCount: { fontSize: 11, color: COLORS.textLight, textAlign: 'right', marginTop: 4 },
  photoRow: { flexDirection: 'row' },
  addPhotoBtn: { width: 90, height: 90, backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.primary, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  addPhotoText: { fontSize: 11, color: COLORS.primary, marginTop: 4, fontWeight: '600' },
  photoPreview: { position: 'relative', marginRight: 8 },
  previewImg: { width: 90, height: 90, borderRadius: 10 },
  removePhotoBtn: { position: 'absolute', top: -6, right: -6, backgroundColor: COLORS.white, borderRadius: 10 },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 12, gap: 8, marginBottom: 10 },
  gpsBtnText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  miniMap: { height: 160, borderRadius: 10, marginBottom: 8 },
  pin: { backgroundColor: COLORS.white, borderRadius: 16, padding: 5, borderWidth: 2, borderColor: COLORS.primary },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.white, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border },
  tagBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tagBtnText: { fontSize: 13, color: COLORS.textLight, fontWeight: '600' },
  tagBtnTextActive: { color: COLORS.white },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: 14, height: 56, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 8 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
});
