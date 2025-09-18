import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  SafeAreaView,
  ScrollView,
  Platform,
  Linking,
  Image
} from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import * as Location from 'expo-location';
import * as MediaLibrary from 'expo-media-library';
import { Video, ResizeMode } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';

const CameraEvidence = ({ navigation }) => {
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [hasAudioPermission, setHasAudioPermission] = useState(null);
  const [hasLocationPermission, setHasLocationPermission] = useState(null);
  const [hasMediaLibraryPermission, setHasMediaLibraryPermission] = useState(null);
  const [cameraType, setCameraType] = useState(CameraType.back);

 const [isRecording, setIsRecording] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [capturedMedia, setCapturedMedia] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);
  const [mediaType, setMediaType] = useState(null);

  const cameraRef = useRef(null);
  const videoRef = useRef(null);
  const recordingTimerRef = useRef(null);

  // Request permissions on component mount
  useEffect(() => {
    (async () => {
      const cameraStatus = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(cameraStatus.status === 'granted');

      const audioStatus = await Camera.requestMicrophonePermissionsAsync();
      setHasAudioPermission(audioStatus.status === 'granted');

      const locationStatus = await Location.requestForegroundPermissionsAsync();
      setHasLocationPermission(locationStatus.status === 'granted');

      const mediaLibraryStatus = await MediaLibrary.requestPermissionsAsync();
      setHasMediaLibraryPermission(mediaLibraryStatus.status === 'granted');

      if (locationStatus.status === 'granted') {
        getCurrentLocation();
      }
    })();

    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  // Get current location
  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });
      setCurrentLocation(location.coords);
    } catch (error) {
      console.error('Error getting location:', error);
      setLocationError('Unable to get location');
    }
  };

  // Toggle camera type (front/back)
  const toggleCameraType = () => {
    setCameraType(current =>
      current === CameraType.back ? CameraType.front : CameraType.back
    );
  };

  // Take a photo
  const takePhoto = async () => {
    if (cameraRef.current && !isCapturing && !isRecording) {
      setIsCapturing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          exif: true,
        });

        const photoWithMetadata = {
          ...photo,
          location: currentLocation,
          timestamp: new Date().toISOString(),
          type: 'photo',
        };

        setCapturedMedia(prev => [photoWithMetadata, ...prev]);
        saveToMediaLibrary(photo.uri, 'photo');
        uploadToCloud(photoWithMetadata);
      } catch (error) {
        console.error('Error taking photo:', error);
        Alert.alert('Error', 'Failed to capture photo');
      } finally {
        setIsCapturing(false);
      }
    }
  };

  // Start recording video
  const startRecording = async () => {
    if (cameraRef.current && !isRecording && !isCapturing) {
      setIsRecording(true);
      setVideoDuration(0);
      
      recordingTimerRef.current = setInterval(() => {
        setVideoDuration(prev => prev + 1);
      }, 1000);

      try {
        const video = await cameraRef.current.recordAsync({
          quality: Camera.Constants.VideoQuality['720p'],
          maxDuration: 60,
          mute: false,
        });

        const videoWithMetadata = {
          ...video,
          location: currentLocation,
          timestamp: new Date().toISOString(),
          duration: videoDuration,
          type: 'video',
        };

        setCapturedMedia(prev => [videoWithMetadata, ...prev]);
        saveToMediaLibrary(video.uri, 'video');
        uploadToCloud(videoWithMetadata);
      } catch (error) {
        console.error('Error recording video:', error);
        Alert.alert('Error', 'Failed to record video');
      } finally {
        setIsRecording(false);
        setVideoDuration(0);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
        }
      }
    }
  };

  // Stop recording video
  const stopRecording = () => {
    if (cameraRef.current && isRecording) {
      cameraRef.current.stopRecording();
      setIsRecording(false);
      setVideoDuration(0);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  // Save media to device library
  const saveToMediaLibrary = async (uri, type) => {
    if (hasMediaLibraryPermission) {
      try {
        const asset = await MediaLibrary.createAssetAsync(uri);
        await MediaLibrary.createAlbumAsync('SafetyEvidence', asset, false);
        console.log(`${type} saved to gallery`);
      } catch (error) {
        console.error(`Error saving ${type} to gallery:`, error);
      }
    }
  };

  // Upload media to cloud storage
  const uploadToCloud = async (media) => {
    setUploading(true);
    setUploadProgress(0);
    
    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
      
      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      console.log('Media uploaded successfully:', media);
      
      Alert.alert(
        'Success', 
        `${media.type === 'photo' ? 'Photo' : 'Video'} uploaded successfully with location data`,
        [{ text: 'OK' }]
      );
      
    } catch (error) {
      console.error('Error uploading to cloud:', error);
      Alert.alert('Upload Error', 'Failed to upload media. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Format time for video duration display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Open media preview
  const openPreview = (uri, type) => {
    setPreviewUri(uri);
    setMediaType(type);
    setPreviewVisible(true);
  };

  // Close media preview
  const closePreview = () => {
    setPreviewVisible(false);
    setPreviewUri(null);
    setMediaType(null);
  };

  // Handle permission errors
  if (hasCameraPermission === false || hasAudioPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Camera and microphone permissions are required to use this feature.
        </Text>
        <TouchableOpacity 
          style={styles.permissionButton}
          onPress={() => Linking.openSettings()}
        >
          <Text style={styles.permissionButtonText}>Open Settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Camera Evidence</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        <Camera 
          ref={cameraRef} 
          style={styles.camera} 
          type={cameraType}
          ratio="16:9"
        >
          <View style={styles.cameraOverlay}>
            {/* Location indicator */}
            <View style={styles.locationIndicator}>
              <Ionicons name="location" size={16} color="white" />
              <Text style={styles.locationText}>
                {currentLocation 
                  ? `Lat: ${currentLocation.latitude.toFixed(4)}, Long: ${currentLocation.longitude.toFixed(4)}`
                  : 'Getting location...'
                }
              </Text>
            </View>

            {/* Recording timer */}
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>{formatTime(videoDuration)}</Text>
              </View>
            )}

            {/* Camera controls */}
            <View style={styles.controlsContainer}>
              <TouchableOpacity 
                style={styles.flipButton}
                onPress={toggleCameraType}
              >
                <Ionicons name="camera-reverse" size={28} color="white" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.captureButton,
                  isRecording && styles.recordingButton
                ]}
                onPress={isRecording ? stopRecording : takePhoto}
                onLongPress={startRecording}
                delayLongPress={300}
                disabled={isCapturing}
              >
                {isCapturing ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <View style={[
                    styles.captureButtonInner,
                    isRecording && styles.recordingButtonInner
                  ]} />
                )}
              </TouchableOpacity>

              <View style={styles.placeholder} />
            </View>
          </View>
        </Camera>
      </View>

      {/* Upload Progress */}
      {uploading && (
        <View style={styles.uploadContainer}>
          <Text style={styles.uploadText}>Uploading evidence...</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
          </View>
          <Text style={styles.uploadPercent}>{uploadProgress}%</Text>
        </View>
      )}

      {/* Captured Media Thumbnails */}
      {capturedMedia.length > 0 && (
        <View style={styles.mediaContainer}>
          <Text style={styles.mediaTitle}>Recent Evidence</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {capturedMedia.map((media, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.mediaThumbnail}
                onPress={() => openPreview(media.uri, media.type)}
              >
                {media.type === 'photo' ? (
                  <Ionicons name="image" size={32} color="#6A1B9A" />
                ) : (
                  <Ionicons name="videocam" size={32} color="#6A1B9A" />
                )}
                <Text style={styles.mediaTime}>
                  {new Date(media.timestamp).toLocaleTimeString()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Media Preview Modal */}
      <Modal
        visible={previewVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closePreview}
      >
        <View style={styles.previewContainer}>
          <TouchableOpacity 
            style={styles.previewCloseButton}
            onPress={closePreview}
          >
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>
          
          {mediaType === 'photo' ? (
            <View style={styles.imagePreview}>
              <Image 
                source={{ uri: previewUri }} 
                style={styles.previewImage}
                resizeMode="contain"
              />
            </View>
          ) : (
            <Video
              ref={videoRef}
              source={{ uri: previewUri }}
              style={styles.videoPreview}
              resizeMode={ResizeMode.CONTAIN}
              useNativeControls
              isLooping
            />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#6A1B9A',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 32,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  permissionButton: {
    backgroundColor: '#6A1B9A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
  },
  locationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    margin: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  locationText: {
    color: 'white',
    fontSize: 12,
    marginLeft: 4,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 16,
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    marginRight: 8,
  },
  recordingText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  flipButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'white',
  },
  recordingButton: {
    backgroundColor: 'rgba(255, 0, 0, 0.5)',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  recordingButtonInner: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: 'red',
  },
  placeholder: {
    width: 50,
  },
  uploadContainer: {
    padding: 16,
    backgroundColor: 'rgba(106, 27, 154, 0.8)',
  },
  uploadText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 3,
  },
  uploadPercent: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  mediaContainer: {
    padding: 16,
    backgroundColor: '#000',
  },
  mediaTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  mediaThumbnail: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  mediaTime: {
    color: 'white',
    fontSize: 10,
    marginTop: 4,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  videoPreview: {
    width: '100%',
    height: '100%',
  },
});

export default CameraEvidence;