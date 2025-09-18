import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  Switch,
  SafeAreaView,
} from 'react-native';

const SettingsScreen = ({ navigation, route }) => {
  // User data from HomeScreen
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');

  // Simple Safety Settings States
  const [contentFilterEnabled, setContentFilterEnabled] = useState(false);
  const [heartRateMonitorEnabled, setHeartRateMonitorEnabled] = useState(false);
  const [locationSharingEnabled, setLocationSharingEnabled] = useState(true);
  const [emergencyCallEnabled, setEmergencyCallEnabled] = useState(true);
  const [emergencyNotifications, setEmergencyNotifications] = useState(true);
  const [safetyTips, setSafetyTips] = useState(true);

  useEffect(() => {
    // Load user data and settings
    loadUserData();
    loadAllSettings();
  }, []);

  const loadUserData = async () => {
    try {
      if (route?.params?.userData) {
        const { name, email, phone } = route.params.userData;
        setUserName(name || 'User');
        setUserEmail(email || '');
        setUserPhone(phone || '');
      } else {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const storedUserData = await AsyncStorage.getItem('userData');
        if (storedUserData) {
          const userData = JSON.parse(storedUserData);
          setUserName(userData.name || 'User');
          setUserEmail(userData.email || '');
          setUserPhone(userData.phone || '');
        }
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const loadAllSettings = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      
      const settings = await AsyncStorage.multiGet([
        'contentFilterEnabled',
        'heartRateMonitorEnabled',
        'locationSharingEnabled',
        'emergencyCallEnabled',
        'emergencyNotifications',
        'safetyTips',
      ]);

      settings.forEach(([key, value]) => {
        if (value !== null) {
          const parsedValue = JSON.parse(value);
          
          switch (key) {
            case 'contentFilterEnabled':
              setContentFilterEnabled(parsedValue);
              break;
            case 'heartRateMonitorEnabled':
              setHeartRateMonitorEnabled(parsedValue);
              break;
            case 'locationSharingEnabled':
              setLocationSharingEnabled(parsedValue);
              break;
            case 'emergencyCallEnabled':
              setEmergencyCallEnabled(parsedValue);
              break;
            case 'emergencyNotifications':
              setEmergencyNotifications(parsedValue);
              break;
            case 'safetyTips':
              setSafetyTips(parsedValue);
              break;
          }
        }
      });
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  const saveSetting = async (key, value) => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem(key, JSON.stringify(value));
      console.log(`Setting ${key} saved:`, value);
    } catch (error) {
      console.log(`Error saving ${key}:`, error);
    }
  };

  // Setting Toggle Handlers
  const handleContentFilter = (value) => {
    setContentFilterEnabled(value);
    saveSetting('contentFilterEnabled', value);
    
    if (value) {
      Alert.alert(
        'Content Filter Enabled',
        'Inappropriate content will be blocked for safer browsing.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleHeartRateMonitor = (value) => {
    setHeartRateMonitorEnabled(value);
    saveSetting('heartRateMonitorEnabled', value);
  };

  const handleLocationSharing = (value) => {
    setLocationSharingEnabled(value);
    saveSetting('locationSharingEnabled', value);
    
    if (!value) {
      Alert.alert(
        'Warning',
        'Disabling location sharing may reduce emergency response effectiveness.',
        [{ text: 'Understand' }]
      );
    }
  };

  const handleEmergencyCall = (value) => {
    setEmergencyCallEnabled(value);
    saveSetting('emergencyCallEnabled', value);
  };

  const handleEmergencyNotifications = (value) => {
    setEmergencyNotifications(value);
    saveSetting('emergencyNotifications', value);
  };

  const handleSafetyTips = (value) => {
    setSafetyTips(value);
    saveSetting('safetyTips', value);
  };

  // Back Handler
  const handleBack = () => {
    navigation.navigate('Home', {
      userData: {
        name: userName,
        email: userEmail,
        phone: userPhone,
      },
    });
  };

  // Setting Item Component
  const SettingItem = ({ title, description, value, onValueChange, icon }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingContent}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {description && (
            <Text style={styles.settingDescription}>{description}</Text>
          )}
        </View>
        <Switch
          trackColor={{ false: '#E0E0E0', true: '#6A1B9A' }}
          thumbColor={value ? '#FFFFFF' : '#F4F3F4'}
          onValueChange={onValueChange}
          value={value}
          style={styles.switch}
        />
      </View>
    </View>
  );

  // Section Component
  const SettingSection = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Safety Features Section */}
          <SettingSection title="Safety Features">
            <SettingItem
              icon="🛡️"
              title="Content Filter"
              description="Block inappropriate content while browsing"
              value={contentFilterEnabled}
              onValueChange={handleContentFilter}
            />
            
            <SettingItem
              icon="❤️"
              title="Heart Rate Monitor"
              description="Monitor heart health status"
              value={heartRateMonitorEnabled}
              onValueChange={handleHeartRateMonitor}
            />
            
            <SettingItem
              icon="📍"
              title="Location Sharing"
              description="Share location during emergencies"
              value={locationSharingEnabled}
              onValueChange={handleLocationSharing}
            />
          </SettingSection>

          {/* Emergency Settings Section */}
          <SettingSection title="Emergency Settings">
            <SettingItem
              icon="📞"
              title="Emergency Call"
              description="Allow automatic emergency calls"
              value={emergencyCallEnabled}
              onValueChange={handleEmergencyCall}
            />
          </SettingSection>

          {/* Notifications Section */}
          <SettingSection title="Notifications">
            <SettingItem
              icon="🚨"
              title="Emergency Alerts"
              description="Receive emergency notifications"
              value={emergencyNotifications}
              onValueChange={handleEmergencyNotifications}
            />
            
            <SettingItem
              icon="💡"
              title="Safety Tips"
              description="Get daily safety reminders"
              value={safetyTips}
              onValueChange={handleSafetyTips}
            />
          </SettingSection>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoText}>
              Keep these settings enabled for better safety and protection.
            </Text>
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
  header: {
    backgroundColor: '#6A1B9A',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 16,
  },
  settingItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 18,
  },
  switch: {
    transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
  },
  infoSection: {
    marginTop: 30,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default SettingsScreen;