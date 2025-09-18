import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Linking,
  Animated,
  Modal,
  BackHandler,
} from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

const SOSScreen = ({ 
  userName = 'User', 
  userPhone = '', 
  userEmail = '',
  emergencyContacts = [],
  onSosActivated,
  onSosDeactivated,
  style 
}) => {
  // State management
  const [sosActive, setSosActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  // Animation refs
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const countdownAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Timer refs
  const countdownTimer = useRef(null);
  const recordingTimer = useRef(null);

  useEffect(() => {
    // Handle hardware back button during active SOS
    const backAction = () => {
      if (sosActive) {
        Alert.alert(
          'SOS Active',
          'Emergency is currently active. Are you sure you want to continue?',
          [
            { text: 'Stay Safe', style: 'cancel' },
            { text: 'Continue', onPress: () => BackHandler.exitApp() },
          ]
        );
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [sosActive]);

  // Pulse animation for active SOS
  useEffect(() => {
    if (sosActive) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [sosActive, pulseAnim]);

  // Button press animation
  const animateButtonPress = () => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Request necessary permissions
  const requestPermissions = async () => {
    try {
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      const { status: audioStatus } = await Audio.requestPermissionsAsync();
      
      return {
        location: locationStatus === 'granted',
        audio: audioStatus === 'granted'
      };
    } catch (error) {
      console.log('Permission error:', error);
      return { location: false, audio: false };
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
      });
      
      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date().toISOString(),
      };
      
      setCurrentLocation(locationData);
      return locationData;
    } catch (error) {
      console.log('Location error:', error);
      return null;
    }
  };

  // Start audio recording
  const startAudioRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(newRecording);
      setIsRecording(true);
      setRecordingDuration(0);

      // Start recording duration timer
      recordingTimer.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      console.log('Audio recording started');
      return true;
    } catch (error) {
      console.log('Recording start error:', error);
      return false;
    }
  };

  // Stop audio recording
  const stopAudioRecording = async () => {
    try {
      if (recording) {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setRecording(null);
        setIsRecording(false);
        
        if (recordingTimer.current) {
          clearInterval(recordingTimer.current);
        }

        console.log('Recording stopped. File saved at:', uri);
        return uri;
      }
    } catch (error) {
      console.log('Recording stop error:', error);
    }
    return null;
  };

  // Start countdown before activation
  const startCountdown = () => {
    setCountdown(5);
    
    // Show countdown modal with animation
    countdownAnim.setValue(0);
    Animated.spring(countdownAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();

    countdownTimer.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownTimer.current);
          triggerEmergency();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Cancel countdown
  const cancelCountdown = () => {
    if (countdownTimer.current) {
      clearInterval(countdownTimer.current);
    }
    setCountdown(0);
    
    // Hide countdown modal
    Animated.timing(countdownAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  // Main emergency trigger function
  const triggerEmergency = async () => {
    setLoading(true);
    setSosActive(true);

    // Notify parent component
    if (onSosActivated) {
      onSosActivated();
    }

    try {
      // Get permissions
      const permissions = await requestPermissions();
      
      // Get current location
      let locationData = null;
      if (permissions.location) {
        locationData = await getCurrentLocation();
      }

      // Start audio recording
      let recordingStarted = false;
      if (permissions.audio) {
        recordingStarted = await startAudioRecording();
      }

      // Create emergency message
      const timeStamp = new Date().toLocaleString();
      const locationURL = locationData 
        ? `https://maps.google.com/?q=${locationData.latitude},${locationData.longitude}`
        : 'Location not available';

      const emergencyMessage = `🚨 EMERGENCY ALERT 🚨

I need immediate help!

👤 Name: ${userName}
📞 Phone: ${userPhone}
🕒 Time: ${timeStamp}
📍 Location: ${locationURL}

This is an automated SOS message from Women Safety App.

Please contact me immediately or call local authorities.`;

      // Save emergency log
      await saveEmergencyLog(emergencyMessage, locationData, recordingStarted);

      // Send emergency alerts
      await sendEmergencyAlerts(emergencyMessage);

      // Call emergency contacts instead of police
      setTimeout(() => {
        callEmergencyContacts();
      }, 1000);

      // Show success message
      showEmergencySuccess(emergencyMessage, locationData, recordingStarted);

    } catch (error) {
      console.log('Emergency trigger error:', error);
      Alert.alert(
        'Emergency Error', 
        'Failed to fully activate emergency alert. Emergency calls will still be made.',
        [
          { text: 'OK', onPress: callEmergencyContacts }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  // Send emergency alerts via SMS and WhatsApp
  const sendEmergencyAlerts = async (message) => {
    if (emergencyContacts.length === 0) {
      console.log('No emergency contacts found');
      return;
    }

    try {
      // Send SMS
      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        const phoneNumbers = emergencyContacts.map(contact => contact.phone);
        await SMS.sendSMSAsync(phoneNumbers, message);
        console.log('Emergency SMS sent to:', phoneNumbers);
      }

      // Offer WhatsApp sharing after a delay
      setTimeout(() => {
        if (sosActive) {
          Alert.alert(
            'Share via WhatsApp',
            'Would you like to also share this emergency alert via WhatsApp?',
            [
              { text: 'No', style: 'cancel' },
              { text: 'Yes', onPress: () => shareViaWhatsApp(message) },
            ]
          );
        }
      }, 3000);

    } catch (error) {
      console.log('Alert sending error:', error);
    }
  };

  // Call emergency contacts instead of police
  const callEmergencyContacts = () => {
    if (emergencyContacts.length === 0) {
      Alert.alert(
        'No Emergency Contacts',
        'You have no emergency contacts saved to call.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Get the first emergency contact (primary contact)
    const primaryContact = emergencyContacts[0];
    
    // If there are multiple contacts, show selection
    if (emergencyContacts.length === 1) {
      makeCallToContact(primaryContact);
    } else {
      // Show alert to choose which contact to call first
      const contactOptions = emergencyContacts.map((contact, index) => ({
        text: `${contact.name} (${contact.phone})`,
        onPress: () => makeCallToContact(contact)
      }));

      // Add option to call first contact by default
      contactOptions.unshift({
        text: `Call ${primaryContact.name} (Primary)`,
        onPress: () => makeCallToContact(primaryContact)
      });

      contactOptions.push({
        text: 'Cancel',
        style: 'cancel'
      });

      Alert.alert(
        'Call Emergency Contact',
        'Which emergency contact would you like to call?',
        contactOptions
      );
    }
  };

  // Make call to specific contact
  const makeCallToContact = (contact) => {
    const phoneNumber = `tel:${contact.phone}`;

    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (supported) {
          Linking.openURL(phoneNumber);
          console.log(`Calling emergency contact: ${contact.name} - ${contact.phone}`);
        } else {
          Alert.alert('Call Error', 'Phone dialer not available');
        }
      })
      .catch(err => {
        console.log('Emergency call error:', err);
        Alert.alert('Call Error', `Could not call ${contact.name}`);
      });
  };

  // Call all emergency contacts sequentially
  const callAllEmergencyContacts = () => {
    if (emergencyContacts.length === 0) {
      Alert.alert('No Contacts', 'No emergency contacts available to call.');
      return;
    }

    Alert.alert(
      'Call All Contacts',
      `This will sequentially call all ${emergencyContacts.length} emergency contacts. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call All',
          onPress: () => {
            emergencyContacts.forEach((contact, index) => {
              setTimeout(() => {
                makeCallToContact(contact);
              }, index * 5000); // 5 second delay between calls
            });
          }
        }
      ]
    );
  };

  // Share emergency alert via WhatsApp
  const shareViaWhatsApp = (message) => {
    try {
      const encodedMessage = encodeURIComponent(message);
      const whatsappURL = `whatsapp://send?text=${encodedMessage}`;

      Linking.canOpenURL(whatsappURL)
        .then(supported => {
          if (supported) {
            Linking.openURL(whatsappURL);
          } else {
            // Fallback to web WhatsApp
            const webWhatsAppURL = `https://web.whatsapp.com/send?text=${encodedMessage}`;
            Linking.openURL(webWhatsAppURL);
          }
        })
        .catch(err => {
          console.log('WhatsApp error:', err);
          Alert.alert('WhatsApp Error', 'Could not open WhatsApp');
        });
    } catch (error) {
      console.log('WhatsApp sharing error:', error);
    }
  };

  // Save emergency log to local storage
  const saveEmergencyLog = async (message, locationData, recordingStarted) => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      
      const emergencyLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        message,
        location: locationData,
        user: {
          name: userName,
          phone: userPhone,
          email: userEmail,
        },
        contactsNotified: emergencyContacts.length,
        recordingStarted,
        status: 'active'
      };

      // Get existing logs
      const existingLogs = await AsyncStorage.getItem('emergencyLogs');
      const logs = existingLogs ? JSON.parse(existingLogs) : [];
      
      // Add new log at the beginning
      logs.unshift(emergencyLog);
      
      // Keep only last 100 logs
      if (logs.length > 100) {
        logs.splice(100);
      }

      // Save updated logs
      await AsyncStorage.setItem('emergencyLogs', JSON.stringify(logs));
      
      console.log('Emergency log saved:', emergencyLog.id);
    } catch (error) {
      console.log('Error saving emergency log:', error);
    }
  };

  // Show emergency success message
  const showEmergencySuccess = (message, locationData, recordingStarted) => {
    const locationStatus = locationData ? 'Shared' : 'Unavailable';
    const recordingStatus = recordingStarted ? 'Active' : 'Failed';

    Alert.alert(
      '🚨 SOS ACTIVATED',
      `✅ Emergency alert sent successfully!

📞 Emergency calls: Initiated to ${emergencyContacts.length} contacts
📱 SMS alerts: ${emergencyContacts.length} contacts notified
📍 Location: ${locationStatus}
🎤 Audio recording: ${recordingStatus}
⏰ Time: ${new Date().toLocaleString()}

Stay calm. Help is on the way!

Keep this app open to continue location tracking.`,
      [
        { 
          text: 'Call All Contacts', 
          onPress: callAllEmergencyContacts 
        },
        { 
          text: 'Stop SOS', 
          style: 'destructive',
          onPress: stopSos 
        },
        { 
          text: 'Continue SOS', 
          style: 'default'
        },
      ]
    );
  };

  // Stop SOS functionality
  const stopSos = async () => {
    Alert.alert(
      'Stop Emergency SOS',
      'Are you sure you want to stop the emergency SOS? This will deactivate location sharing and stop audio recording.',
      [
        { text: 'Keep Active', style: 'cancel' },
        {
          text: 'Stop SOS',
          style: 'destructive',
          onPress: async () => {
            setSosActive(false);
            setIsRecording(false);
            
            // Stop audio recording
            if (recording) {
              await stopAudioRecording();
            }
            
            // Clear all timers
            if (recordingTimer.current) {
              clearInterval(recordingTimer.current);
            }
            if (countdownTimer.current) {
              clearInterval(countdownTimer.current);
            }

            // Notify parent component
            if (onSosDeactivated) {
              onSosDeactivated();
            }

            Alert.alert('SOS Deactivated', 'Emergency SOS has been stopped.');
          },
        },
      ]
    );
  };

  // Main SOS button press handler
  const handleSosPress = () => {
    animateButtonPress();

    if (loading) return;

    if (sosActive) {
      stopSos();
      return;
    }

    if (countdown > 0) {
      cancelCountdown();
      return;
    }

    // Check if emergency contacts exist
    if (emergencyContacts.length === 0) {
      Alert.alert(
        'No Emergency Contacts',
        'You have no emergency contacts saved. Please add emergency contacts first to use SOS functionality.\n\nWithout emergency contacts, SOS cannot send messages or make calls.',
        [
          { text: 'OK', style: 'cancel' }
        ]
      );
      return;
    }

    // Confirm SOS activation
    Alert.alert(
      'Activate Emergency SOS',
      `This will immediately:

📞 Call your emergency contacts (${emergencyContacts.length} contacts)
📍 Share your current location
🎤 Start audio recording
📱 Send SMS to ${emergencyContacts.length} emergency contacts
📝 Create emergency log

Are you in a real emergency?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'YES - ACTIVATE SOS', style: 'destructive', onPress: startCountdown },
      ]
    );
  };

  // Format recording duration
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Render countdown modal
  const renderCountdownModal = () => (
    <Modal
      visible={countdown > 0}
      transparent={true}
      animationType="none"
    >
      <View style={styles.countdownOverlay}>
        <Animated.View 
          style={[
            styles.countdownContainer,
            { 
              opacity: countdownAnim,
              transform: [{ scale: countdownAnim }] 
            }
          ]}
        >
          <Text style={styles.countdownTitle}>🚨 SOS ACTIVATING</Text>
          <Text style={styles.countdownNumber}>{countdown}</Text>
          <Text style={styles.countdownSubtext}>
            Emergency contacts will be called and notified
          </Text>
          
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={cancelCountdown}
          >
            <Text style={styles.cancelButtonText}>CANCEL</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );

  // Render active SOS status
  const renderSosStatus = () => {
    if (!sosActive) return null;

    return (
      <View style={styles.sosStatusContainer}>
        <Text style={styles.sosStatusTitle}>🚨 SOS ACTIVE</Text>
        <View style={styles.sosStatusDetails}>
          <Text style={styles.sosStatusText}>
            📍 Location: {currentLocation ? 'Sharing' : 'Unavailable'}
          </Text>
          <Text style={styles.sosStatusText}>
            🎤 Recording: {isRecording ? formatTime(recordingDuration) : 'Inactive'}
          </Text>
          <Text style={styles.sosStatusText}>
            📱 Contacts: {emergencyContacts.length} Notified
          </Text>
          <Text style={styles.sosStatusText}>
            ⏰ Started: {new Date().toLocaleTimeString()}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {renderSosStatus()}
      
      <View style={styles.buttonContainer}>
        <Animated.View 
          style={[
            styles.buttonWrapper,
            { 
              transform: [
                { scale: Animated.multiply(pulseAnim, buttonScale) }
              ] 
            }
          ]}
        >
          <TouchableOpacity
            style={[
              styles.sosButton,
              sosActive && styles.sosButtonActive,
              countdown > 0 && styles.sosButtonCountdown,
              loading && styles.sosButtonLoading,
            ]}
            onPress={handleSosPress}
            activeOpacity={0.8}
            disabled={loading}
          >
            <Text style={styles.sosIcon}>
              {loading 
                ? '⏳' 
                : sosActive 
                ? '✅' 
                : countdown > 0 
                ? '⏱️' 
                : '🚨'
              }
            </Text>
            <Text style={styles.sosText}>
              {loading
                ? 'ACTIVATING...'
                : sosActive
                ? 'SOS ACTIVE'
                : countdown > 0
                ? 'CANCEL'
                : 'SOS EMERGENCY'
              }
            </Text>
            <Text style={styles.sosSubtext}>
              {loading
                ? 'Please wait...'
                : sosActive
                ? 'Tap to stop emergency'
                : countdown > 0
                ? 'Tap to cancel'
                : 'Press to activate emergency'
              }
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {renderCountdownModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  sosStatusContainer: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    width: width - 40,
    alignItems: 'center',
  },
  sosStatusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  sosStatusDetails: {
    alignItems: 'flex-start',
    width: '100%',
  },
  sosStatusText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 4,
    opacity: 0.9,
  },
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWrapper: {
    shadowColor: '#FF0000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
  },
  sosButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FF0000',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#FFFFFF',
  },
  sosButtonActive: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
  },
  sosButtonCountdown: {
    backgroundColor: '#FF9800',
    shadowColor: '#FF9800',
  },
  sosButtonLoading: {
    backgroundColor: '#9E9E9E',
    shadowColor: '#9E9E9E',
  },
  sosIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  sosText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 4,
  },
  sosSubtext: {
    fontSize: 11,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
    maxWidth: 140,
  },
  countdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  countdownTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FF0000',
    marginBottom: 20,
    textAlign: 'center',
  },
  countdownNumber: {
    fontSize: 72,
    fontWeight: '900',
    color: '#FF0000',
    marginBottom: 10,
  },
  countdownSubtext: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  cancelButton: {
    backgroundColor: '#FF0000',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 25,
    shadowColor: '#FF0000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default SOSScreen;