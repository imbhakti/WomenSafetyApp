import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Alert,
  Linking,
  Platform,
  Vibration
} from 'react-native';

const HeartRateMonitor = ({ navigation }) => {
  const [heartRate, setHeartRate] = useState(0);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [emergencySent, setEmergencySent] = useState(false);
  const [lastReadingTime, setLastReadingTime] = useState(null);
  const [history, setHistory] = useState([]);

  // Heart rate zones
  const [zone, setZone] = useState('Normal');
  
  // Emergency contacts (would be loaded from storage)
  const [emergencyContacts, setEmergencyContacts] = useState([
    { name: 'Emergency Contact 1', phone: '+1234567890' },
    { name: 'Emergency Contact 2', phone: '+0987654321' },
  ]);

  useEffect(() => {
    // Load saved heart rate data and emergency contacts
    const loadData = async () => {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const savedData = await AsyncStorage.getItem('heartRateData');
        const contacts = await AsyncStorage.getItem('emergencyContacts');
        
        if (savedData) {
          const data = JSON.parse(savedData);
          setHistory(data.history || []);
        }
        
        if (contacts) {
          setEmergencyContacts(JSON.parse(contacts));
        }
      } catch (error) {
        console.log('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  // Simulate heart rate monitoring (in a real app, this would connect to a smartwatch)
  useEffect(() => {
    let interval;
    if (isMonitoring && isConnected) {
      interval = setInterval(() => {
        // Simulate realistic heart rate changes
        const randomChange = Math.floor(Math.random() * 11) - 5; // -5 to +5
        let newHeartRate = Math.max(40, Math.min(180, heartRate + randomChange));
        
        // Occasionally simulate abnormal readings for testing
        if (Math.random() < 0.1) {
          newHeartRate = Math.random() < 0.5 ? 40 + Math.floor(Math.random() * 20) : 160 + Math.floor(Math.random() * 30);
        }
        
        setHeartRate(newHeartRate);
        setLastReadingTime(new Date());
        
        // Add to history
        const newRecord = {
          rate: newHeartRate,
          time: new Date().toLocaleTimeString(),
          date: new Date().toLocaleDateString(),
          zone: calculateZone(newHeartRate)
        };
        
        setHistory(prev => {
          const newHistory = [newRecord, ...prev.slice(0, 19)]; // Keep last 20 readings
          saveHistory(newHistory);
          return newHistory;
        });
        
        // Check for emergency conditions
        checkForEmergency(newHeartRate);
      }, 2000); // Update every 2 seconds
    }
    
    return () => clearInterval(interval);
  }, [isMonitoring, isConnected, heartRate]);

  const calculateZone = (rate) => {
    if (rate < 60) return 'Dangerously Low';
    if (rate < 100) return 'Normal';
    if (rate < 120) return 'Elevated';
    if (rate < 140) return 'High';
    return 'Dangerously High';
  };

  const saveHistory = async (historyData) => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('heartRateData', JSON.stringify({
        history: historyData,
        lastUpdated: new Date().toISOString()
      }));
    } catch (error) {
      console.log('Error saving heart rate data:', error);
    }
  };

  const checkForEmergency = (rate) => {
    const currentZone = calculateZone(rate);
    setZone(currentZone);
    
    // Check for dangerous conditions
    if (rate < 50 || rate > 160) {
      // Vibrate for warning
      Vibration.vibrate([500, 500, 500]);
      
      // Show warning alert
      Alert.alert(
        'Abnormal Heart Rate',
        `Your heart rate is ${rate} BPM which is considered ${currentZone}.`,
        [{ text: 'OK' }]
      );
      
      // Send emergency alert if condition persists
      if (!emergencySent) {
        setTimeout(() => {
          sendEmergencyAlert(rate, currentZone);
        }, 60000); // Send after 1 minute of abnormal reading
      }
    }
  };

  const sendEmergencyAlert = async (rate, zone) => {
    setEmergencySent(true);
    
    // Get current location (simplified)
    const location = "Current Location: Latitude: 40.7128, Longitude: -74.0060"; // In real app, use Geolocation API
    
    // Prepare emergency message
    const message = `EMERGENCY: Heart rate alert! 
User's heart rate is ${rate} BPM (${zone}). 
${location}
Time: ${new Date().toLocaleString()}
Please check on them immediately.`;
    
    // Send to all emergency contacts
    for (const contact of emergencyContacts) {
      try {
        const url = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;
        await Linking.openURL(url);
      } catch (error) {
        console.log(`Failed to send SMS to ${contact.name}:`, error);
      }
    }
    
    Alert.alert(
      'Emergency Alert Sent',
      'Your emergency contacts have been notified with your location and heart rate information.',
      [{ text: 'OK' }]
    );
  };

  const connectDevice = () => {
    // In a real app, this would connect to a smartwatch via Bluetooth
    Alert.alert(
      'Connect Device',
      'Searching for heart rate monitors...',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Simulate Connection',
          onPress: () => {
            setIsConnected(true);
            Alert.alert('Connected', 'Heart rate monitor connected successfully.');
          }
        }
      ]
    );
  };

  const startMonitoring = () => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please connect a heart rate monitor first.');
      return;
    }
    
    setIsMonitoring(true);
    setEmergencySent(false);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
  };

  const getZoneColor = () => {
    switch(zone) {
      case 'Dangerously Low': return '#FF0000';
      case 'Dangerously High': return '#FF0000';
      case 'High': return '#FF9800';
      case 'Elevated': return '#FFC107';
      case 'Normal': return '#4CAF50';
      default: return '#757575';
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Heart Rate Monitor</Text>
            <View style={styles.headerRight} />
          </View>

          {/* Connection Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Device Status</Text>
            <View style={styles.statusCard}>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Connection:</Text>
                <View style={[styles.statusIndicator, { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }]}>
                  <Text style={styles.statusText}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Monitoring:</Text>
                <View style={[styles.statusIndicator, { backgroundColor: isMonitoring ? '#4CAF50' : '#F44336' }]}>
                  <Text style={styles.statusText}>
                    {isMonitoring ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>
              
              {!isConnected && (
                <TouchableOpacity style={styles.connectButton} onPress={connectDevice}>
                  <Text style={styles.connectButtonText}>Connect Device</Text>
                </TouchableOpacity>
              )}
              
              {isConnected && !isMonitoring && (
                <TouchableOpacity style={styles.startButton} onPress={startMonitoring}>
                  <Text style={styles.startButtonText}>Start Monitoring</Text>
                </TouchableOpacity>
              )}
              
              {isMonitoring && (
                <TouchableOpacity style={styles.stopButton} onPress={stopMonitoring}>
                  <Text style={styles.stopButtonText}>Stop Monitoring</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Current Heart Rate */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Heart Rate</Text>
            <View style={styles.heartRateCard}>
              <Text style={styles.heartRateValue}>{heartRate}</Text>
              <Text style={styles.heartRateUnit}>BPM</Text>
              <View style={[styles.zoneIndicator, { backgroundColor: getZoneColor() }]}>
                <Text style={styles.zoneText}>{zone}</Text>
              </View>
              
              {lastReadingTime && (
                <Text style={styles.lastReading}>
                  Last reading: {lastReadingTime.toLocaleTimeString()}
                </Text>
              )}
            </View>
          </View>

          {/* Emergency Contacts */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Contacts</Text>
            <Text style={styles.contactInfo}>
              In case of abnormal heart rate, alerts will be sent to:
            </Text>
            
            {emergencyContacts.map((contact, index) => (
              <View key={index} style={styles.contactItem}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
            ))}
            
            <Text style={styles.emergencyNote}>
              Emergency alerts include your current heart rate, condition, and location.
            </Text>
          </View>

          {/* Heart Rate History */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent History</Text>
            
            {history.length === 0 ? (
              <Text style={styles.noHistoryText}>No heart rate data recorded yet.</Text>
            ) : (
              <>
                {history.slice(0, 5).map((record, index) => (
                  <View key={index} style={styles.historyItem}>
                    <Text style={styles.historyTime}>{record.time}</Text>
                    <Text style={styles.historyRate}>{record.rate} BPM</Text>
                    <View style={[styles.historyZone, { backgroundColor: getZoneColor() }]}>
                      <Text style={styles.historyZoneText}>{record.zone}</Text>
                    </View>
                  </View>
                ))}
                
                {history.length > 5 && (
                  <TouchableOpacity 
                    style={styles.viewAllButton}
                    onPress={() => navigation.navigate('HeartRateHistory')}
                  >
                    <Text style={styles.viewAllButtonText}>View All History</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>

          {/* Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Heart Rate Monitoring</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>
                • Normal resting heart rate: 60-100 BPM{'\n'}
                • Bradycardia: Below 60 BPM{'\n'}
                • Tachycardia: Above 100 BPM{'\n'}
                • Emergency alerts are sent for persistent abnormal readings{'\n'}
                • Your location is included in emergency alerts
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#6A1B9A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerRight: {
    width: 40,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    margin: 16,
    marginBottom: 0,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
  },
  statusIndicator: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  connectButton: {
    backgroundColor: '#6A1B9A',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  stopButton: {
    backgroundColor: '#F44336',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  stopButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  heartRateCard: {
    alignItems: 'center',
    padding: 20,
  },
  heartRateValue: {
    fontSize: 64,
    fontWeight: '700',
    color: '#6A1B9A',
  },
  heartRateUnit: {
    fontSize: 20,
    color: '#757575',
    marginBottom: 16,
  },
  zoneIndicator: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 12,
  },
  zoneText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  lastReading: {
    fontSize: 14,
    color: '#757575',
  },
  contactInfo: {
    fontSize: 14,
    color: '#424242',
    marginBottom: 12,
  },
  contactItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
  },
  contactPhone: {
    fontSize: 14,
    color: '#757575',
  },
  emergencyNote: {
    fontSize: 12,
    color: '#F44336',
    fontStyle: 'italic',
    marginTop: 12,
  },
  noHistoryText: {
    textAlign: 'center',
    color: '#757575',
    fontStyle: 'italic',
    padding: 16,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  historyTime: {
    fontSize: 14,
    color: '#757575',
    width: '30%',
  },
  historyRate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    width: '30%',
  },
  historyZone: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  historyZoneText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  viewAllButton: {
    backgroundColor: '#6A1B9A',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  viewAllButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#E1BEE7',
    borderRadius: 8,
    padding: 16,
  },
  infoText: {
    color: '#4A148C',
    lineHeight: 24,
  },
});

export default HeartRateMonitor;