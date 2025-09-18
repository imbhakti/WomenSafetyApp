import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Platform,
  Linking,
  AppState,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';

const JourneyTracking = () => {
  const navigation = useNavigation();
  const [isJourneyActive, setIsJourneyActive] = useState(false);
  const [destination, setDestination] = useState('');
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [estimatedArrival, setEstimatedArrival] = useState(null);
  const [journeyStatus, setJourneyStatus] = useState('Not Started');
  const [emergencyContacts, setEmergencyContacts] = useState([
    { name: 'Emergency Contact 1', phone: '+1234567890' },
    { name: 'Emergency Contact 2', phone: '+1234567891' },
  ]);

  const locationWatchId = useRef(null);
  const journeyTimer = useRef(null);
  const checkInTimer = useRef(null);

  useEffect(() => {
    loadEmergencyContacts();
    requestLocationPermission();
    
    const appStateListener = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      if (locationWatchId.current) {
        Geolocation.clearWatch(locationWatchId.current);
      }
      if (journeyTimer.current) {
        clearInterval(journeyTimer.current);
      }
      if (checkInTimer.current) {
        clearInterval(checkInTimer.current);
      }
      appStateListener?.remove();
    };
  }, );

  const loadEmergencyContacts = async () => {
    try {
      const contacts = await AsyncStorage.getItem('emergencyContacts');
      if (contacts) {
        setEmergencyContacts(JSON.parse(contacts));
      }
    } catch (error) {
      console.log('Error loading contacts:', error);
    }
  };

  const requestLocationPermission = () => {
    Geolocation.requestAuthorization();
  };

  const handleAppStateChange = (nextAppState) => {
    if (nextAppState === 'background' && isJourneyActive) {
      // Continue tracking in background
      sendUpdateToContacts('Journey continues in background');
    }
  };

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ latitude, longitude });
          resolve({ latitude, longitude });
        },
        (error) => {
          console.log('Location error:', error);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  };

  const calculateETA = async (destination) => {
    try {
      const currentLoc = await getCurrentLocation();
      // In a real app, you would use Google Maps API to calculate actual ETA
      // For now, we'll simulate with a basic calculation
      const estimatedMinutes = Math.floor(Math.random() * 30) + 10; // 10-40 minutes
      const arrivalTime = new Date(Date.now() + estimatedMinutes * 60000);
      setEstimatedArrival(arrivalTime);
      return estimatedMinutes;
    } catch (error) {
      console.log('ETA calculation error:', error);
      return 20; // Default ETA
    }
  };

  const startJourney = async () => {
    if (!destination.trim()) {
      Alert.alert('Error', 'Please enter your destination');
      return;
    }

    if (emergencyContacts.length === 0) {
      Alert.alert('Error', 'Please add emergency contacts first');
      return;
    }

    try {
      const location = await getCurrentLocation();
      const eta = await calculateETA(destination);
      
      setIsJourneyActive(true);
      setStartTime(new Date());
      setJourneyStatus('Journey Started');
      
      // Start location tracking
      startLocationTracking();
      
      // Send initial notification
      sendUpdateToContacts(`Journey started to ${destination}. ETA: ${eta} minutes`);
      
      // Set up periodic check-ins
      startPeriodicCheckIns();
      
      // Set up auto-arrival detection
      startArrivalDetection();

      Alert.alert('Journey Started', `Safe journey to ${destination}!`);
      
    } catch (error) {
      Alert.alert('Error', 'Could not start journey. Please check your location settings.');
    }
  };

  const startLocationTracking = () => {
    locationWatchId.current = Geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ latitude, longitude });
        
        // Check if arrived at destination (simplified logic)
        checkArrival({ latitude, longitude });
      },
      (error) => {
        console.log('Location tracking error:', error);
        handleEmergency('Location tracking failed');
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 50, // Update every 50 meters
        interval: 30000, // Update every 30 seconds
      }
    );
  };

  const startPeriodicCheckIns = () => {
    checkInTimer.current = setInterval(() => {
      if (isJourneyActive) {
        sendUpdateToContacts('Journey update: Still on the way, all good!');
      }
    }, 10 * 60 * 1000); // Every 10 minutes
  };

  const startArrivalDetection = () => {
    // Set timer based on ETA + buffer time
    const bufferTime = 15 * 60 * 1000; // 15 minutes buffer
    const arrivalTime = estimatedArrival ? estimatedArrival.getTime() : Date.now() + 30 * 60 * 1000;
    
    journeyTimer.current = setTimeout(() => {
      if (isJourneyActive) {
        handleDelayedArrival();
      }
    }, arrivalTime - Date.now() + bufferTime);
  };

  const checkArrival = (location) => {
    // In a real app, you would check if the user is within a certain radius of destination
    // For demo purposes, we'll simulate arrival detection
    
    // This is where you'd implement actual distance calculation to destination
    // For now, we'll use a simple time-based check
    if (startTime && (Date.now() - startTime.getTime()) > 2 * 60 * 1000) { // 2 minutes for demo
      // showArrivalConfirmation();
    }
  };

  const showArrivalConfirmation = () => {
    Alert.alert(
      'Have you arrived safely?',
      'Tap "Yes" if you have reached your destination safely.',
      [
        {
          text: 'Yes, I\'m Safe',
          onPress: confirmArrival,
        },
        {
          text: 'Not Yet',
          onPress: extendJourney,
        },
        {
          text: 'Emergency',
          onPress: triggerEmergency,
          style: 'destructive',
        },
      ]
    );
  };

  const confirmArrival = () => {
    setIsJourneyActive(false);
    setJourneyStatus('Arrived Safely');
    
    // Clear all timers
    if (locationWatchId.current) {
      Geolocation.clearWatch(locationWatchId.current);
    }
    if (journeyTimer.current) {
      clearTimeout(journeyTimer.current);
    }
    if (checkInTimer.current) {
      clearInterval(checkInTimer.current);
    }
    
    sendUpdateToContacts(`✅ Arrived safely at ${destination}!`);
    Alert.alert('Great!', 'Glad you arrived safely!');
  };

  const extendJourney = () => {
    const newETA = new Date(Date.now() + 15 * 60 * 1000); // Add 15 more minutes
    setEstimatedArrival(newETA);
    sendUpdateToContacts('Journey extended - still on the way, ETA updated');
    
    // Reset arrival detection timer
    if (journeyTimer.current) {
      clearTimeout(journeyTimer.current);
    }
    startArrivalDetection();
  };

  const handleDelayedArrival = () => {
    Alert.alert(
      'Journey Delayed',
      'You haven\'t confirmed arrival. Are you safe?',
      [
        {
          text: 'I\'m Safe',
          onPress: extendJourney,
        },
        {
          text: 'Send SOS',
          onPress: triggerEmergency,
          style: 'destructive',
        },
      ]
    );
  };

  const stopJourney = () => {
    Alert.alert(
      'Stop Journey Tracking',
      'Are you sure you want to stop tracking this journey?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Stop',
          onPress: () => {
            setIsJourneyActive(false);
            setJourneyStatus('Journey Stopped');
            
            // Clear all tracking
            if (locationWatchId.current) {
              Geolocation.clearWatch(locationWatchId.current);
            }
            if (journeyTimer.current) {
              clearTimeout(journeyTimer.current);
            }
            if (checkInTimer.current) {
              clearInterval(checkInTimer.current);
            }
            
            sendUpdateToContacts('Journey tracking stopped');
          },
        },
      ]
    );
  };

  const triggerEmergency = () => {
    handleEmergency('Emergency triggered by user');
  };

  const handleEmergency = (reason) => {
    setJourneyStatus('Emergency Alert Sent');
    
    const emergencyMessage = `🚨 EMERGENCY ALERT! 
${reason}
Last known location: ${currentLocation ? `${currentLocation.latitude}, ${currentLocation.longitude}` : 'Unknown'}
Time: ${new Date().toLocaleString()}
Destination: ${destination}`;

    // Send emergency alerts
    sendEmergencyAlerts(emergencyMessage);
    
    Alert.alert(
      'Emergency Alert Sent',
      'Emergency contacts have been notified with your location.',
      [
        {
          text: 'Call Emergency Services',
          onPress: () => Linking.openURL('tel:911'),
        },
        {
          text: 'OK',
        },
      ]
    );
  };

  const sendUpdateToContacts = (message) => {
    emergencyContacts.forEach(contact => {
      const fullMessage = `${message}\n\nLocation: ${currentLocation ? 
        `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}` : 
        'Location unavailable'}\n\nFrom: Women & Child Safety App`;
      
      sendSMS(contact.phone, fullMessage);
    });
  };

  const sendEmergencyAlerts = (message) => {
    emergencyContacts.forEach(contact => {
      // Send SMS
      sendSMS(contact.phone, message);
      
      // Make emergency call (to first contact)
      if (contact === emergencyContacts[0]) {
        setTimeout(() => {
          Linking.openURL(`tel:${contact.phone}`);
        }, 2000);
      }
    });
  };

  const sendSMS = (phoneNumber, message) => {
    const url = Platform.select({
      ios: `sms:${phoneNumber}&body=${encodeURIComponent(message)}`,
      android: `sms:${phoneNumber}?body=${encodeURIComponent(message)}`,
    });
    
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      }
    });
  };

  const sendWhatsAppMessage = (phoneNumber, message) => {
    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
    
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      }
    });
  };

  const openMaps = () => {
    if (currentLocation) {
      const url = Platform.select({
        ios: `maps:${currentLocation.latitude},${currentLocation.longitude}`,
        android: `geo:${currentLocation.latitude},${currentLocation.longitude}`,
      });
      
      Linking.openURL(url);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Safe Journey Tracker</Text>
        <Text style={styles.subtitle}>Your safety is our priority</Text>
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Journey Status:</Text>
        <Text style={[styles.statusText, 
          isJourneyActive ? styles.activeStatus : styles.inactiveStatus]}>
          {journeyStatus}
        </Text>
      </View>

      {!isJourneyActive ? (
        <View style={styles.setupContainer}>
          <Text style={styles.sectionTitle}>Start Your Safe Journey</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Enter your destination"
            value={destination}
            onChangeText={setDestination}
            multiline
          />
          
          <TouchableOpacity 
            style={styles.startButton} 
            onPress={startJourney}
          >
            <Text style={styles.startButtonText}>Start Journey Tracking</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.activeJourneyContainer}>
          <View style={styles.journeyInfo}>
            <Text style={styles.destinationText}>Going to: {destination}</Text>
            <Text style={styles.timeText}>
              Started: {startTime?.toLocaleTimeString()}
            </Text>
            {estimatedArrival && (
              <Text style={styles.timeText}>
                ETA: {estimatedArrival.toLocaleTimeString()}
              </Text>
            )}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.arrivedButton}
              onPress={showArrivalConfirmation}
            >
              <Text style={styles.buttonText}>I've Arrived Safely</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.extendButton}
              onPress={extendJourney}
            >
              <Text style={styles.buttonText}>Extend Journey</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.emergencyButton}
              onPress={triggerEmergency}
            >
              <Text style={styles.buttonText}>🚨 Emergency</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.stopButton}
              onPress={stopJourney}
            >
              <Text style={styles.buttonText}>Stop Tracking</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.featuresContainer}>
        <Text style={styles.sectionTitle}>Safety Features</Text>
        
        <TouchableOpacity style={styles.featureButton} onPress={openMaps}>
          <Text style={styles.featureText}>📍 View Current Location</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => navigation.navigate('EmergencyContacts')}
        >
          <Text style={styles.featureText}>👥 Manage Emergency Contacts</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.featureButton}
          onPress={() => sendUpdateToContacts('Manual check-in: I am safe!')}
        >
          <Text style={styles.featureText}>✅ Send Manual Check-in</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>How It Works:</Text>
        <Text style={styles.infoText}>
          • Set your destination and start tracking{'\n'}
          • Your emergency contacts get updates automatically{'\n'}
          • Confirm arrival when you reach safely{'\n'}
          • Emergency alerts sent if you don't arrive on time{'\n'}
          • One-tap emergency button for instant help
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#e91e63',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  statusContainer: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  activeStatus: {
    color: '#4caf50',
  },
  inactiveStatus: {
    color: '#757575',
  },
  setupContainer: {
    margin: 15,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 50,
  },
  startButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  activeJourneyContainer: {
    margin: 15,
  },
  journeyInfo: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  destinationText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  timeText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  actionButtons: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 2,
  },
  arrivedButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  extendButton: {
    backgroundColor: '#ff9800',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  emergencyButton: {
    backgroundColor: '#f44336',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  stopButton: {
    backgroundColor: '#757575',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  featuresContainer: {
    margin: 15,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 2,
  },
  featureButton: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  featureText: {
    fontSize: 16,
    color: '#1976d2',
    fontWeight: '500',
  },
  infoContainer: {
    margin: 15,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 2,
    marginBottom: 30,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#666',
  },
});

export default JourneyTracking;