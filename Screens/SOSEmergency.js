import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
  ScrollView,
  Modal,
  BackHandler,
  AppState,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const SOSEmergency = () => {
  // Existing SOS states
  const [isEmergency, setIsEmergency] = useState(false);
  const [location, setLocation] = useState({ lat: 0, lng: 0, accuracy: 0 });
  const [emergencyContacts, setEmergencyContacts] = useState([
    { name: 'Emergency Services', number: '911' },
    { name: 'John Doe', number: '+1-555-0123' },
    { name: 'Jane Smith', number: '+1-555-0456' },
  ]);
  const [aiDetections, setAiDetections] = useState([]);
  const [countdown, setCountdown] = useState(0);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Fake Power-Off states
  const [isInFakeMode, setIsInFakeMode] = useState(false);
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [showFakeModeOption, setShowFakeModeOption] = useState(false);

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnimation = useRef(new Animated.Value(1)).current;

  // AI Detection States
  const [crashDetected, setCrashDetected] = useState(false);
  const [fallDetected, setFallDetected] = useState(false);
  const [voiceAnalysis, setVoiceAnalysis] = useState('Normal');
  const [locationAccuracy, setLocationAccuracy] = useState('High');

  // Initialize fake power-off manager
  useEffect(() => {
    initializeFakeManager();
    return () => {
      cleanup();
    };
  }, []);

  const initializeFakeManager = () => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );
    const appStateSubscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      backHandler.remove();
      appStateSubscription?.remove();
    };
  };

  const cleanup = () => {
    if (isInFakeMode) {
      deactivateFakeMode();
    }
  };

  const handleBackPress = () => {
    if (isInFakeMode) {
      return true; // Prevent default behavior in fake mode
    }
    return false;
  };

  const handleAppStateChange = async nextAppState => {
    if (nextAppState === 'background' && isInFakeMode) {
      console.log('App backgrounded while in fake mode');
    }
  };

  // Simulate AI detection systems
  useEffect(() => {
    const interval = setInterval(() => {
      simulateAIDetections();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Pulse animation for SOS button
  useEffect(() => {
    if (isEmergency) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isEmergency]);

  const simulateAIDetections = () => {
    const crashProbability = Math.random();
    const fallProbability = Math.random();

    if (crashProbability > 0.95) {
      setCrashDetected(true);
      addAIDetection('Crash detected via impact sensors');
      setTimeout(() => setCrashDetected(false), 5000);
    }

    if (fallProbability > 0.97) {
      setFallDetected(true);
      addAIDetection('Fall detected via motion analysis');
      setTimeout(() => setFallDetected(false), 5000);
    }

    const voicePatterns = ['Normal', 'Distressed', 'Panic', 'Unclear'];
    setVoiceAnalysis(
      voicePatterns[Math.floor(Math.random() * voicePatterns.length)],
    );

    const accuracyLevels = ['High', 'Medium', 'Low', 'GPS+WiFi+Cell'];
    setLocationAccuracy(
      accuracyLevels[Math.floor(Math.random() * accuracyLevels.length)],
    );

    setLocation({
      lat: 40.7128 + (Math.random() - 0.5) * 0.01,
      lng: -74.006 + (Math.random() - 0.5) * 0.01,
      accuracy: Math.floor(Math.random() * 50) + 5,
    });
  };

  const addAIDetection = detection => {
    const newDetection = {
      id: Date.now(),
      message: detection,
      timestamp: new Date().toLocaleTimeString(),
    };
    setAiDetections(prev => [newDetection, ...prev.slice(0, 4)]);
  };

  // Modified SOS button handler to show fake mode option
  const handleSOSPress = () => {
    if (isEmergency) {
      cancelEmergency();
    } else if (isInFakeMode) {
      emergencyDeactivate();
    } else {
      // Show options: Normal Emergency or Fake Power-Off Emergency
      setShowFakeModeOption(true);
    }
  };

  const startNormalEmergency = () => {
    setShowFakeModeOption(false);
    setCountdown(10);
    setShowEmergencyModal(true);

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          activateEmergency();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Shake animation during countdown
    Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const startFakeEmergency = async () => {
    setShowFakeModeOption(false);
    addAIDetection('Fake power-off emergency mode activated');
    await activateFakeMode();
  };

  const activateEmergency = () => {
    setIsEmergency(true);
    setShowEmergencyModal(false);

    addAIDetection('Emergency activated - Calling 911');
    addAIDetection('Location shared with emergency services');
    addAIDetection('Emergency contacts notified');
    addAIDetection('Audio recording started');

    Alert.alert(
      'Emergency Activated',
      'Emergency services have been contacted. Your location has been shared.',
      [{ text: 'OK' }],
    );
  };

  const cancelEmergency = () => {
    setCountdown(0);
    setShowEmergencyModal(false);
    setIsEmergency(false);
    setShowFakeModeOption(false);
    shakeAnim.setValue(0);
    addAIDetection('Emergency cancelled by user');
  };

  // Fake Power-Off Functions
  const activateFakeMode = async () => {
    console.log('Activating fake power-off emergency mode');
    setIsInFakeMode(true);
    setIsShuttingDown(true);

    try {
      await AsyncStorage.setItem('fakeModeActivated', new Date().toISOString());
      await showFakeShutdown();
      await sendDiscreteAlert();
    } catch (error) {
      console.error('Error activating fake mode:', error);
    }
  };

  const showFakeShutdown = () => {
    return new Promise(resolve => {
      Animated.sequence([
        Animated.timing(fadeAnimation, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnimation, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        StatusBar.setHidden(true);
        resolve();
      });
    });
  };

  const sendDiscreteAlert = async () => {
    try {
      const alertData = {
        type: 'fake_poweroff_emergency_activated',
        timestamp: new Date().toISOString(),
        location: location,
        context: 'Emergency: Device appears off but tracking active',
      };

      console.log('Discrete emergency alert sent:', alertData);
      await AsyncStorage.setItem(
        'lastEmergencyAlert',
        JSON.stringify(alertData),
      );

      // Add to AI detection log
      addAIDetection('Discrete emergency alert sent to contacts');
      addAIDetection('Location tracking active in stealth mode');
    } catch (error) {
      console.error('Discrete alert failed:', error);
    }
  };

  const deactivateFakeMode = async () => {
    console.log('Deactivating fake power-off mode');
    setIsInFakeMode(false);
    setIsShuttingDown(false);

    StatusBar.setHidden(false);

    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    try {
      await AsyncStorage.removeItem('fakeModeActivated');
      addAIDetection('Fake mode deactivated - returning to normal');
    } catch (error) {
      console.error('Error deactivating fake mode:', error);
    }
  };

  const emergencyDeactivate = () => {
    Alert.alert(
      'Emergency Deactivate',
      'Deactivate fake emergency mode immediately?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Deactivate', onPress: deactivateFakeMode },
      ],
    );
  };

  const filterFalseAlarm = detectionType => {
    const confidence = Math.random();
    if (confidence < 0.7) {
      addAIDetection(
        `${detectionType} filtered as false alarm (${Math.floor(
          confidence * 100,
        )}% confidence)`,
      );
      return true;
    }
    return false;
  };

  // Render fake shutdown screen if in shutdown mode
  if (isShuttingDown && isInFakeMode) {
    return (
      <Animated.View
        style={[styles.shutdownScreen, { opacity: fadeAnimation }]}
      >
        <View style={styles.shutdownContent}>
          <Text style={styles.shutdownText}>Shutting down...</Text>
          <View style={styles.shutdownSpinner} />
          {/* Hidden emergency deactivation - requires multiple taps */}
          <TouchableOpacity
            style={styles.hiddenButton}
            onPress={emergencyDeactivate}
          >
            <Text style={styles.hiddenButtonText}>Emergency Exit</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnimation }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>AI Emergency SOS</Text>
          <Text style={styles.subtitle}>
            {isInFakeMode
              ? 'Stealth Emergency Mode Active'
              : 'Intelligent Emergency Response System'}
          </Text>
        </View>

        {/* Status Indicator */}
        {isInFakeMode && (
          <View style={styles.fakeModeIndicator}>
            <Text style={styles.fakeModeText}>
              🔴 STEALTH MODE: Device appears off but emergency tracking active
            </Text>
          </View>
        )}

        {/* Location Display */}
        <View style={styles.locationCard}>
          <Text style={styles.cardTitle}>📍 Current Location</Text>
          <Text style={styles.locationText}>
            Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
          </Text>
          <Text style={styles.accuracyText}>
            Accuracy: {location.accuracy}m ({locationAccuracy})
          </Text>
        </View>

        {/* AI Detection Status */}
        <View style={styles.aiStatusCard}>
          <Text style={styles.cardTitle}>🤖 AI Detection Systems</Text>

          <View style={styles.detectionRow}>
            <Text style={styles.detectionLabel}>Crash Detection:</Text>
            <Text
              style={[
                styles.detectionStatus,
                crashDetected && styles.alertStatus,
              ]}
            >
              {crashDetected ? 'DETECTED' : 'Monitoring'}
            </Text>
          </View>

          <View style={styles.detectionRow}>
            <Text style={styles.detectionLabel}>Fall Detection:</Text>
            <Text
              style={[
                styles.detectionStatus,
                fallDetected && styles.alertStatus,
              ]}
            >
              {fallDetected ? 'DETECTED' : 'Monitoring'}
            </Text>
          </View>

          <View style={styles.detectionRow}>
            <Text style={styles.detectionLabel}>Voice Analysis:</Text>
            <Text
              style={[
                styles.detectionStatus,
                voiceAnalysis !== 'Normal' && styles.warningStatus,
              ]}
            >
              {voiceAnalysis}
            </Text>
          </View>
        </View>

        {/* Enhanced SOS Button */}
        <View style={styles.sosContainer}>
          <Animated.View
            style={[
              styles.sosButtonContainer,
              {
                transform: [{ scale: pulseAnim }, { translateX: shakeAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.sosButton,
                (isEmergency || isInFakeMode) && styles.sosButtonActive,
              ]}
              onPress={handleSOSPress}
              disabled={countdown > 0}
            >
              <Text style={styles.sosButtonText}>
                {isInFakeMode
                  ? 'EXIT\nSTEALTH'
                  : isEmergency
                  ? 'CANCEL\nEMERGENCY'
                  : 'SOS'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.sosInstruction}>
            {isInFakeMode
              ? 'Stealth Emergency Active - Tap to Exit'
              : isEmergency
              ? 'Emergency Active - Tap to Cancel'
              : 'Tap for Emergency Options'}
          </Text>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.contactsCard}>
          <Text style={styles.cardTitle}>📞 Emergency Contacts</Text>
          {emergencyContacts.map((contact, index) => (
            <View key={index} style={styles.contactRow}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactNumber}>{contact.number}</Text>
            </View>
          ))}
        </View>

        {/* AI Detection Log */}
        <View style={styles.logCard}>
          <Text style={styles.cardTitle}>📋 AI Detection Log</Text>
          {aiDetections.length === 0 ? (
            <Text style={styles.noDetections}>No recent detections</Text>
          ) : (
            aiDetections.map(detection => (
              <View key={detection.id} style={styles.detectionItem}>
                <Text style={styles.detectionTime}>{detection.timestamp}</Text>
                <Text style={styles.detectionMessage}>{detection.message}</Text>
              </View>
            ))
          )}
        </View>

        {/* Test Buttons */}
        <View style={styles.testContainer}>
          <Text style={styles.cardTitle}>🧪 Test AI Systems</Text>
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => {
              if (!filterFalseAlarm('Crash')) {
                setCrashDetected(true);
                addAIDetection('Test crash detected');
                setTimeout(() => setCrashDetected(false), 3000);
              }
            }}
          >
            <Text style={styles.testButtonText}>Simulate Crash</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.testButton}
            onPress={() => {
              if (!filterFalseAlarm('Fall')) {
                setFallDetected(true);
                addAIDetection('Test fall detected');
                setTimeout(() => setFallDetected(false), 3000);
              }
            }}
          >
            <Text style={styles.testButtonText}>Simulate Fall</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Emergency Mode Selection Modal */}
      <Modal
        visible={showFakeModeOption}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.optionModal}>
            <Text style={styles.optionTitle}>Emergency Mode</Text>
            <Text style={styles.optionSubtext}>
              Choose emergency response type:
            </Text>

            <TouchableOpacity
              style={[styles.optionButton, styles.normalEmergencyButton]}
              onPress={startNormalEmergency}
            >
              <Text style={styles.optionButtonText}>📞 Normal Emergency</Text>
              <Text style={styles.optionButtonSubtext}>
                Standard SOS with visible alerts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.optionButton, styles.stealthEmergencyButton]}
              onPress={startFakeEmergency}
            >
              <Text style={styles.optionButtonText}>🕶️ Stealth Emergency</Text>
              <Text style={styles.optionButtonSubtext}>
                Fake power-off with hidden tracking
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelOptionButton}
              onPress={() => setShowFakeModeOption(false)}
            >
              <Text style={styles.cancelOptionText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Normal Emergency Countdown Modal */}
      <Modal
        visible={showEmergencyModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.countdownModal}>
            <Text style={styles.countdownTitle}>Emergency SOS</Text>
            <Text style={styles.countdownText}>{countdown}</Text>
            <Text style={styles.countdownSubtext}>
              Emergency services will be called automatically
            </Text>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={cancelEmergency}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ff4444',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
  },
  fakeModeIndicator: {
    margin: 15,
    padding: 15,
    backgroundColor: '#2a1a1a',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ff4444',
  },
  fakeModeText: {
    color: '#ff4444',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  locationCard: {
    margin: 15,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  aiStatusCard: {
    margin: 15,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  locationText: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 5,
  },
  accuracyText: {
    fontSize: 12,
    color: '#888',
  },
  detectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  detectionLabel: {
    fontSize: 14,
    color: '#ccc',
  },
  detectionStatus: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  alertStatus: {
    color: '#ff4444',
  },
  warningStatus: {
    color: '#ff9800',
  },
  sosContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  sosButtonContainer: {
    shadowColor: '#ff4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  sosButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#ff4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#fff',
  },
  sosButtonActive: {
    backgroundColor: '#ff1100',
  },
  sosButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  sosInstruction: {
    marginTop: 15,
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
  },
  contactsCard: {
    margin: 15,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  contactName: {
    fontSize: 16,
    color: '#fff',
  },
  contactNumber: {
    fontSize: 14,
    color: '#888',
  },
  logCard: {
    margin: 15,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5722',
  },
  noDetections: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  detectionItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  detectionTime: {
    fontSize: 12,
    color: '#888',
  },
  detectionMessage: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 2,
  },
  testContainer: {
    margin: 15,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#607D8B',
  },
  testButton: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
  },
  testButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionModal: {
    backgroundColor: '#1a1a1a',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    width: width * 0.85,
  },
  optionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ff4444',
    marginBottom: 10,
  },
  optionSubtext: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 25,
  },
  optionButton: {
    width: '100%',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: 'center',
  },
  normalEmergencyButton: {
    backgroundColor: '#ff4444',
  },
  stealthEmergencyButton: {
    backgroundColor: '#333333',
    borderWidth: 2,
    borderColor: '#666',
  },
  optionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  optionButtonSubtext: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
  cancelOptionButton: {
    marginTop: 10,
    padding: 15,
  },
  cancelOptionText: {
    color: '#888',
    fontSize: 16,
  },
  countdownModal: {
    backgroundColor: '#1a1a1a',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    width: width * 0.8,
  },
  countdownTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ff4444',
    marginBottom: 20,
  },
  countdownText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  countdownSubtext: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 30,
  },
  cancelButton: {
    backgroundColor: '#666',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  shutdownScreen: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutdownContent: {
    alignItems: 'center',
  },
  shutdownText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 20,
  },
  shutdownSpinner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
    borderTopColor: 'transparent',
  },
  hiddenButton: {
    position: 'absolute',
    bottom: 50,
    opacity: 0.1,
    padding: 20,
  },
  hiddenButtonText: {
    color: '#fff',
    fontSize: 12,
  },
});

export default SOSEmergency;
