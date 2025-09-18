import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  Dimensions,
  SafeAreaView,
  Linking,
  Modal,
  Animated,
} from 'react-native';
// Add these imports for location and SMS
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';

const { width, height } = Dimensions.get('window');

const HomeScreen = ({ navigation, route }) => {
  // Existing state
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [emergencyActivated, setEmergencyActivated] = useState(false);
  const [loading, setLoading] = useState(false);

  // Side menu state
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  const [slideAnim] = useState(new Animated.Value(-width * 0.8));

  // NEW: Modal states for App Info and Disclaimer
  const [appInfoVisible, setAppInfoVisible] = useState(false);
  const [disclaimerVisible, setDisclaimerVisible] = useState(false);

  // Feature status states (for display only)
  const [contentFilterEnabled, setContentFilterEnabled] = useState(false);
  const [heartRateMonitorEnabled, setHeartRateMonitorEnabled] = useState(false);
  const [currentHeartRate, setCurrentHeartRate] = useState(72);

  // Emergency contacts - updated to load from storage
  const [emergencyContacts, setEmergencyContacts] = useState([]);

  // Local authorities data
  const [localAuthorities, setLocalAuthorities] = useState([
    { id: 1, name: 'Police', number: '100', icon: '🚔' },
    { id: 2, name: 'Women Helpline', number: '1091', icon: '👩' },
    { id: 3, name: 'Child Protection', number: '1098', icon: '🧒' },
    { id: 4, name: 'Domestic Abuse', number: '181', icon: '🏠' },
    { id: 5, name: 'Ambulance', number: '108', icon: '🚑' },
    { id: 6, name: 'Disaster Help', number: '108', icon: '⚠️' },
  ]);

  // Updated side menu options (removed app version)
  const sideMenuOptions = [
    { id: 1, title: 'Home', icon: '🏠', action: 'home' },
    { id: 2, title: 'Profile', icon: '👤', action: 'profile' },
    { id: 3, title: 'Emergency Contacts', icon: '📇', action: 'emergency_contacts' },
    { id: 4, title: 'SOS History', icon: '🕒', action: 'sos_history' },
    { id: 5, title: 'App Info', icon: 'ℹ️', action: 'app_info' },
    { id: 6, title: 'Disclaimer', icon: '⚠️', action: 'disclaimer' },
    { id: 7, title: 'Settings', icon: '⚙️', action: 'settings' },
    { id: 8, title: 'Logout', icon: '🚪', action: 'logout' },
  ];

  useEffect(() => {
    // Get user data from navigation params or AsyncStorage
    const getUserData = async () => {
      try {
        if (route?.params?.userData) {
          const { name, email, phone } = route.params.userData;
          if (name && name.trim() !== '') {
            setUserName(name);
          }
          setUserEmail(email || '');
          setUserPhone(phone || '');

          const AsyncStorage =
            require('@react-native-async-storage/async-storage').default;
          await AsyncStorage.setItem(
            'userData',
            JSON.stringify(route.params.userData),
          );
        } else {
          const AsyncStorage =
            require('@react-native-async-storage/async-storage').default;
          const storedUserData = await AsyncStorage.getItem('userData');
          if (storedUserData) {
            const userData = JSON.parse(storedUserData);
            if (userData.name && userData.name.trim() !== '') {
              setUserName(userData.name);
            }
            setUserEmail(userData.email || '');
            setUserPhone(userData.phone || '');
          }
        }
      } catch (error) {
        console.log('Error loading user data:', error);
      }
    };

    // Load safety settings status
    const loadSafetySettings = async () => {
      try {
        const AsyncStorage =
          require('@react-native-async-storage/async-storage').default;
        const contentFilter = await AsyncStorage.getItem(
          'contentFilterEnabled',
        );
        const heartRateMonitor = await AsyncStorage.getItem(
          'heartRateMonitorEnabled',
        );

        if (contentFilter) {
          setContentFilterEnabled(JSON.parse(contentFilter));
        }
        if (heartRateMonitor) {
          setHeartRateMonitorEnabled(JSON.parse(heartRateMonitor));
        }
      } catch (error) {
        console.log('Error loading safety settings:', error);
      }
    };

    // Load emergency contacts
    const loadEmergencyContacts = async () => {
      try {
        const AsyncStorage =
          require('@react-native-async-storage/async-storage').default;
        const contacts = await AsyncStorage.getItem('emergencyContacts');
        if (contacts) {
          const parsedContacts = JSON.parse(contacts);
          setEmergencyContacts(parsedContacts);
        } else {
          // Set default empty array if no contacts exist
          setEmergencyContacts([]);
        }
      } catch (error) {
        console.log('Error loading emergency contacts:', error);
        setEmergencyContacts([]);
      }
    };

    getUserData();
    loadSafetySettings();
    loadEmergencyContacts();

    // Timer for current time
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [route?.params]);

  // Listen for updates when returning from screens
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadEmergencyContacts();
      loadSafetySettings(); // Also reload settings when returning to home
    });

    return unsubscribe;
  }, [navigation]);

  // Function to reload emergency contacts
  const loadEmergencyContacts = async () => {
    try {
      const AsyncStorage =
        require('@react-native-async-storage/async-storage').default;
      const contacts = await AsyncStorage.getItem('emergencyContacts');
      if (contacts) {
        const parsedContacts = JSON.parse(contacts);
        setEmergencyContacts(parsedContacts);
      } else {
        setEmergencyContacts([]);
      }
    } catch (error) {
      console.log('Error loading emergency contacts:', error);
      setEmergencyContacts([]);
    }
  };

  // Function to reload safety settings
  const loadSafetySettings = async () => {
    try {
      const AsyncStorage =
        require('@react-native-async-storage/async-storage').default;
      const contentFilter = await AsyncStorage.getItem(
        'contentFilterEnabled',
      );
      const heartRateMonitor = await AsyncStorage.getItem(
        'heartRateMonitorEnabled',
      );

      if (contentFilter) {
        setContentFilterEnabled(JSON.parse(contentFilter));
      }
      if (heartRateMonitor) {
        setHeartRateMonitorEnabled(JSON.parse(heartRateMonitor));
      }
    } catch (error) {
      console.log('Error loading safety settings:', error);
    }
  };

  // Side menu functions
  const openSideMenu = () => {
    setSideMenuVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const closeSideMenu = () => {
    Animated.timing(slideAnim, {
      toValue: -width * 0.8,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      setSideMenuVisible(false);
    });
  };

  const handleSideMenuOption = action => {
    closeSideMenu();

    setTimeout(() => {
      switch (action) {
        case 'home':
          // Already on home, do nothing or scroll to top
          break;
        case 'profile':
          navigation.navigate('Profile', {
            userData: {
              name: userName,
              email: userEmail,
              phone: userPhone,
            },
          });
          break;
        case 'emergency_contacts':
          // Navigate to Emergency Contacts screen
          navigation.navigate('EmergencyContacts');
          break;
        case 'sos_history':
          // Add navigation logic for SOS history later
          Alert.alert(
            'SOS History',
            'SOS History feature will be available soon',
          );
          break;
        case 'app_info':
          setAppInfoVisible(true); // Show App Info Modal
          break;
        case 'disclaimer':
          setDisclaimerVisible(true); // Show Disclaimer Modal
          break;
        case 'settings':
          // Navigate to Settings screen
          navigation.navigate('Settings', {
            userData: {
              name: userName,
              email: userEmail,
              phone: userPhone,
            },
          });
          break;
        case 'logout':
          handleLogout();
          break;
        default:
          Alert.alert(
            'Coming Soon',
            `${action} feature will be available soon`,
          );
      }
    }, 100);
  };

  // UPDATED: App Info Modal Component (instead of Alert)
  const renderAppInfoModal = () => (
    <Modal
      visible={appInfoVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setAppInfoVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Women & Child Safety App</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setAppInfoVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🛡️</Text>
              <Text style={styles.modalSectionTitle}>About Our Mission</Text>
              <Text style={styles.modalSectionText}>
                Our app is dedicated to ensuring the safety and security of women and children through innovative technology and community support.
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🎯</Text>
              <Text style={styles.modalSectionTitle}>Key Features</Text>
              <Text style={styles.modalSectionText}>
                • Emergency SOS with location sharing{'\n'}
                • Fake call for uncomfortable situations{'\n'}
                • Heart rate monitoring for health emergencies{'\n'}
                • Content filtering for safe browsing{'\n'}
                • Direct connection to local authorities{'\n'}
                • Evidence capture and documentation{'\n'}
                • Safety tips and guidelines
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🌟</Text>
              <Text style={styles.modalSectionTitle}>Our Vision</Text>
              <Text style={styles.modalSectionText}>
                To create a safer world where women and children can live, work, and travel with confidence, knowing help is always just a tap away.
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🤝</Text>
              <Text style={styles.modalSectionTitle}>Community Support</Text>
              <Text style={styles.modalSectionText}>
                This app connects users with emergency services, trusted contacts, and local authorities to ensure rapid response during critical situations.
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>📱</Text>
              <Text style={styles.modalSectionTitle}>Technology for Safety</Text>
              <Text style={styles.modalSectionText}>
                We leverage GPS tracking, automated messaging, and real-time monitoring to provide comprehensive protection.
              </Text>
            </View>

            <Text style={styles.modalFooterText}>Together, we build a safer tomorrow.</Text>
          </ScrollView>
          
          <TouchableOpacity
            style={styles.modalBackButton}
            onPress={() => setAppInfoVisible(false)}
          >
            <Text style={styles.modalBackButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // UPDATED: Disclaimer Modal Component (instead of Alert)
  const renderDisclaimerModal = () => (
    <Modal
      visible={disclaimerVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setDisclaimerVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>⚠️ Important Disclaimer</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setDisclaimerVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.disclaimerHeader}>PLEASE READ CAREFULLY</Text>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🚨</Text>
              <Text style={styles.modalSectionTitle}>Emergency Services</Text>
              <Text style={styles.modalSectionText}>
                This app is designed to complement, not replace, official emergency services. In life-threatening situations, always call local emergency numbers (Police: 100, Ambulance: 108) directly.
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>📱</Text>
              <Text style={styles.modalSectionTitle}>Technology Limitations</Text>
              <Text style={styles.modalSectionText}>
                • GPS accuracy depends on device and network conditions{'\n'}
                • App functionality requires internet connectivity{'\n'}
                • Battery level affects emergency features{'\n'}
                • Device malfunctions may impact performance
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🛡️</Text>
              <Text style={styles.modalSectionTitle}>Privacy & Data</Text>
              <Text style={styles.modalSectionText}>
                • Location data is only shared during emergencies{'\n'}
                • Personal information is stored securely{'\n'}
                • Emergency contacts receive location only when SOS is activated
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>⚖️</Text>
              <Text style={styles.modalSectionTitle}>Legal Notice</Text>
              <Text style={styles.modalSectionText}>
                • This app does not guarantee prevention of incidents{'\n'}
                • Users are responsible for their own safety decisions{'\n'}
                • App developers are not liable for emergency response delays{'\n'}
                • False emergency alerts may have legal consequences
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>👥</Text>
              <Text style={styles.modalSectionTitle}>User Responsibility</Text>
              <Text style={styles.modalSectionText}>
                • Keep emergency contacts updated{'\n'}
                • Test features regularly{'\n'}
                • Maintain device battery and connectivity{'\n'}
                • Use responsibly and avoid false alarms
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionIcon}>🔒</Text>
              <Text style={styles.modalSectionTitle}>Data Security</Text>
              <Text style={styles.modalSectionText}>
                • We protect your privacy and data{'\n'}
                • Information is encrypted and secure{'\n'}
                • No personal data is sold to third parties
              </Text>
            </View>

            <Text style={styles.disclaimerFooter}>
              By using this app, you acknowledge understanding these limitations and agree to use it responsibly as a safety tool.{'\n\n'}
              Stay Safe. Stay Informed. Stay Connected.
            </Text>
          </ScrollView>
          
          <TouchableOpacity
            style={styles.modalBackButton}
            onPress={() => setDisclaimerVisible(false)}
          >
            <Text style={styles.modalBackButtonText}>I Understand</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // Fixed Emergency Press Handler
  const handleEmergencyPress = async () => {
    if (loading) return;

    setLoading(true);
    setEmergencyActivated(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      let latitude = null;
      let longitude = null;
      let locationURL = 'Location not available';
      let liveLocationURL = 'Location not available';

      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
          timeout: 10000,
        });
        latitude = location.coords.latitude;
        longitude = location.coords.longitude;
        locationURL = `https://maps.google.com/?q=${latitude},${longitude}`;

        // Create a more detailed live location link
        liveLocationURL = `https://www.google.com/maps/place/${latitude},${longitude}/@${latitude},${longitude},17z`;
      }

      const timeStamp = new Date().toLocaleString();
      const message = `🚨 EMERGENCY ALERT 🚨

I need immediate help!

👤 Name: ${userName}
📞 Phone: ${userPhone}
🕒 Time: ${timeStamp}
📍 Location: ${locationURL}

This is an automated SOS message from the Women Safety App.`;

      // Check if emergency contacts exist
      if (emergencyContacts.length === 0) {
        Alert.alert(
          '📇 No Emergency Contacts',
          'You have no emergency contacts saved. Would you like to add some now?',
          [
            {
              text: 'Later',
              style: 'cancel',
              onPress: () => {
                // Still show emergency options without SMS
                showEmergencyOptions(message, latitude, longitude);
              },
            },
            {
              text: 'Add Contacts',
              onPress: () => {
                navigation.navigate('EmergencyContacts');
                setEmergencyActivated(false);
              },
            },
          ],
        );
      } else {
        showEmergencyOptions(message, latitude, longitude);
      }

      // Make the emergency call immediately
      makeEmergencyCall();
    } catch (error) {
      console.error('Emergency Error:', error);
      Alert.alert(
        'Error',
        'Something went wrong while triggering emergency alert. Please try again.',
        [{ text: 'OK', onPress: () => setEmergencyActivated(false) }],
      );
    } finally {
      setLoading(false);
    }
  };

  // Helper function to show emergency options
  const showEmergencyOptions = (message, latitude, longitude) => {
    Alert.alert(
      '🚨 Emergency Alert Options',
      'Choose how to send your emergency alert:',
      [
        {
          text: 'SMS Only',
          onPress: () => sendEmergencySMS(message),
        },
        {
          text: 'WhatsApp',
          onPress: () => shareViaWhatsApp(message, latitude, longitude),
        },
        {
          text: 'Both SMS & WhatsApp',
          onPress: () => {
            sendEmergencySMS(message);
            shareViaWhatsApp(message, latitude, longitude);
          },
        },
        {
          text: 'Share Options',
          onPress: () => shareEmergencyAlert(message),
        },
      ],
      { cancelable: false },
    );
  };

  // Function to send SMS
  const sendEmergencySMS = async message => {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable && emergencyContacts.length > 0) {
        // Extract only phone numbers from emergency contacts
        const phoneNumbers = emergencyContacts.map(contact => contact.phone);
        await SMS.sendSMSAsync(phoneNumbers, message);
        console.log('✅ Emergency SMS sent to:', phoneNumbers);
        showSuccessAlert('SMS sent successfully!');
      } else {
        Alert.alert(
          'SMS Not Available',
          'SMS service is not available on this device or no emergency contacts found.',
        );
      }
    } catch (smsError) {
      console.log('❌ SMS failed:', smsError);
      Alert.alert('SMS Error', 'Failed to send SMS. Please try again.');
    }
  };

  // Function to share via WhatsApp
  const shareViaWhatsApp = (message, latitude, longitude) => {
    try {
      // Encode message for URL
      const encodedMessage = encodeURIComponent(message);

      // Create WhatsApp URL with message
      const whatsappURL = `whatsapp://send?text=${encodedMessage}`;

      Linking.canOpenURL(whatsappURL)
        .then(supported => {
          if (supported) {
            Linking.openURL(whatsappURL);
            console.log('✅ WhatsApp opened');
            showSuccessAlert('WhatsApp opened for sharing!');
          } else {
            // If WhatsApp is not installed, try web version
            const webWhatsAppURL = `https://web.whatsapp.com/send?text=${encodedMessage}`;
            Linking.openURL(webWhatsAppURL);
          }
        })
        .catch(err => {
          console.log('❌ WhatsApp failed:', err);
          Alert.alert(
            'WhatsApp Error',
            'Could not open WhatsApp. Please share manually.',
          );
        });
    } catch (error) {
      console.log('WhatsApp sharing error:', error);
      Alert.alert('Error', 'Failed to open WhatsApp sharing.');
    }
  };

  // Function to share via system share dialog
  const shareEmergencyAlert = async message => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(message, {
          dialogTitle: 'Emergency Alert - Share Now',
          mimeType: 'text/plain',
        });
        console.log('✅ Share dialog opened');
      } else {
        // Fallback to basic sharing
        Linking.openURL(`sms:?body=${encodeURIComponent(message)}`);
      }
    } catch (error) {
      console.log('Share error:', error);
      Alert.alert('Share Error', 'Could not open share options.');
    }
  };

  // Enhanced success alert
  const showSuccessAlert = successMessage => {
    Alert.alert(
      '🚨 SOS Activated',
      `✅ ${successMessage}
    
📞 Emergency call initiated
📍 Location shared
⏰ Time: ${new Date().toLocaleString()}

Stay safe and help is on the way!`,
      [
        {
          text: 'OK',
          onPress: () => setTimeout(() => setEmergencyActivated(false), 5000),
        },
        {
          text: 'Share Again',
          onPress: () => {
            // Allow user to share again if needed
            const location = getCurrentLocation();
            if (location) {
              shareLiveLocation(location.latitude, location.longitude);
            }
          },
        },
      ],
    );
  };

  // Function to get current location (helper)
  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 5000,
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.log('Location error:', error);
      return null;
    }
  };

  // Separate function to make emergency call
  const makeEmergencyCall = () => {
    const emergencyNumber = 'tel:100'; // Police emergency number for India

    Linking.canOpenURL(emergencyNumber)
      .then(supported => {
        if (supported) {
          Linking.openURL(emergencyNumber);
        } else {
          Alert.alert('Error', 'Phone dialer not available');
        }
      })
      .catch(err => {
        console.log('Error opening dialer:', err);
        Alert.alert('Error', 'Could not open phone dialer');
      });
  };

  // Function to call a specific number
  const callNumber = (number, name) => {
    const phoneNumber = `tel:${number}`;
    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (supported) {
          Linking.openURL(phoneNumber);
        } else {
          Alert.alert('Error', 'Phone dialer not available');
        }
      })
      .catch(err => {
        console.log('Error opening dialer:', err);
        Alert.alert('Error', 'Could not open phone dialer');
      });
  };

  const handleFeature = featureName => {
    if (featureName === 'Profile') {
      navigation.navigate('Profile', {
        userData: {
          name: userName,
          email: userEmail,
          phone: userPhone,
        },
      });
    } else if (featureName === 'Fake Call') {
      navigation.navigate('FakeCall');
      } else if (featureName === 'Journey Tracking') {
      navigation.navigate('JourneyTracking');
    } else if (featureName === 'Content Filter') {
      navigation.navigate('ContentFilter');
    } else if (featureName === 'Heart Rate Monitor') {
      navigation.navigate('HeartRateMonitor');
    } else if (featureName === 'Camera Evidence') {
      navigation.navigate('CameraEvidence');
    } else if (featureName === 'Smart Safety Guide') {
      navigation.navigate('SafetyTips');
    } else if (featureName === 'Contacts') {
      navigation.navigate('Contacts');
    } else if (featureName === 'Call Contacts') {
      navigation.navigate('CallContacts');
    } else if (featureName === 'Local Authorities') {
      navigation.navigate('LocalAuthorities');
    } else if (featureName === 'Medical Profile') {
      navigation.navigate('MedicalProfile');
    } else {
      Alert.alert(featureName, `${featureName} feature would open here`);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            const AsyncStorage =
              require('@react-native-async-storage/async-storage').default;
            await AsyncStorage.multiRemove(['userData', 'userToken']);
            navigation.replace('Login');
          } catch (error) {
            console.log('Error during logout:', error);
            navigation.replace('Login');
          }
        },
      },
    ]);
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getInitials = name => {
    if (!name) return 'U';
    const nameParts = name.trim().split(' ');
    if (nameParts.length === 1) {
      return nameParts[0].charAt(0).toUpperCase();
    }
    return (
      nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)
    ).toUpperCase();
  };

  // Render local authorities section
  const renderLocalAuthorities = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Connect with Local Authorities</Text>
      <View style={styles.authoritiesGrid}>
        {localAuthorities.map(authority => (
          <TouchableOpacity
            key={authority.id}
            style={styles.authorityButton}
            onPress={() => callNumber(authority.number, authority.name)}
          >
            <Text style={styles.authorityIcon}>{authority.icon}</Text>
            <Text style={styles.authorityName}>{authority.name}</Text>
            <Text style={styles.authorityNumber}>{authority.number}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  // Render Side Menu
  const renderSideMenu = () => (
    <Modal
      visible={sideMenuVisible}
      transparent={true}
      animationType="none"
      onRequestClose={closeSideMenu}
    >
      <View style={styles.sideMenuOverlay}>
        <TouchableOpacity
          style={styles.sideMenuBackground}
          onPress={closeSideMenu}
        />
        <Animated.View style={[styles.sideMenu, { left: slideAnim }]}>
          {/* Profile Section */}
          <View style={styles.sideMenuProfile}>
            <View style={styles.sideMenuProfileCircle}>
              <Text style={styles.sideMenuProfileInitials}>
                {getInitials(userName)}
              </Text>
            </View>
            <View style={styles.sideMenuProfileInfo}>
              <Text style={styles.sideMenuProfileName}>{userName}</Text>
              <Text style={styles.sideMenuProfileContact}>{userPhone}</Text>
            </View>
          </View>

          {/* Menu Options */}
          <ScrollView style={styles.sideMenuOptions}>
            {sideMenuOptions.map(option => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.sideMenuOption,
                  option.action === 'logout' && styles.sideMenuLogoutOption,
                ]}
                onPress={() => handleSideMenuOption(option.action)}
              >
                <Text style={styles.sideMenuOptionIcon}>{option.icon}</Text>
                <Text
                  style={[
                    styles.sideMenuOptionText,
                    option.action === 'logout' && styles.sideMenuLogoutText,
                  ]}
                >
                  {option.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Emergency Contacts Badge */}
          <View style={styles.sideMenuBadgeContainer}>
            <View style={styles.sideMenuBadge}>
              <Text style={styles.sideMenuBadgeText}>
                📇 Emergency Contacts: {emergencyContacts.length}
              </Text>
            </View>
          </View>

          {/* App Version Footer */}
          <View style={styles.sideMenuFooter}>
            <Text style={styles.sideMenuVersionText}>
              Women Safety App v1.0.0
            </Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.greetingContainer}>
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <Text style={styles.userName}>{userName}</Text>
                {/* Safety Status Indicators */}
                <View style={styles.safetyIndicators}>
                  {contentFilterEnabled && (
                    <View style={styles.safetyBadge}>
                      <Text style={styles.safetyBadgeText}>
                        🛡️ Content Protected
                      </Text>
                    </View>
                  )}
                  {heartRateMonitorEnabled && (
                    <View style={[styles.safetyBadge, styles.heartRateBadge]}>
                      <Text style={styles.safetyBadgeText}>
                        ❤️ {currentHeartRate} BPM
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.headerButtons}>
                <TouchableOpacity
                  style={styles.profileButton}
                  onPress={() => handleFeature('Profile')}
                >
                  <Text style={styles.profileInitial}>
                    {getInitials(userName)}
                  </Text>
                </TouchableOpacity>
                {/* Menu Button */}
                <TouchableOpacity
                  style={styles.menuButton}
                  onPress={openSideMenu}
                >
                  <View style={styles.menuLine} />
                  <View style={styles.menuLine} />
                  <View style={styles.menuLine} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.statusText}>
              {emergencyActivated
                ? '🚨 Emergency Active'
                : "You're safe and protected"}
            </Text>
          </View>

          {/* Emergency Button */}
          <View style={styles.emergencySection}>
            <TouchableOpacity
              style={[
                styles.emergencyButton,
                emergencyActivated && styles.emergencyButtonActive,
                loading && styles.emergencyButtonLoading,
              ]}
              onPress={handleEmergencyPress}
              activeOpacity={0.8}
              disabled={loading}
            >
              <View style={styles.emergencyButtonInner}>
                <Text style={styles.emergencyIcon}>
                  {loading ? '⏳' : emergencyActivated ? '✅' : '🚨'}
                </Text>
                <Text style={styles.emergencyText}>
                  {loading
                    ? 'SENDING SOS...'
                    : emergencyActivated
                    ? 'HELP SENT!'
                    : 'SOS EMERGENCY'}
                </Text>
                <Text style={styles.emergencySubtext}>
                  {loading
                    ? 'Getting location & notifying contacts...'
                    : emergencyActivated
                    ? 'Emergency services notified • Location shared'
                    : 'Press to alert authorities & share location'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Local Authorities Section */}
          {renderLocalAuthorities()}

          {/* Medical Profile Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Personal Profile & Medical Info
            </Text>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('Medical Profile')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>🏥</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>Medical Profile</Text>
                  <Text style={styles.featureDescription}>
                    Store blood group, allergies, emergency contacts & medical
                    notes
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('Heart Rate Monitor')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>❤️</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>Heart Rate Monitor</Text>
                  <Text style={styles.featureDescription}>
                    {heartRateMonitorEnabled
                      ? `Monitoring - ${currentHeartRate} BPM`
                      : 'Monitor heart health & detect emergencies'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusIndicator,
                    heartRateMonitorEnabled
                      ? styles.activeIndicator
                      : styles.inactiveIndicator,
                  ]}
                >
                  <Text style={styles.statusIndicatorText}>
                    {heartRateMonitorEnabled ? 'ON' : 'OFF'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Safety Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Safety Features</Text>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('JourneyTracking')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>📹</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>JourneyTracking</Text>
                  <Text style={styles.featureDescription}>
                    Smart Protection with Audio-Video SOS
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Fake Call Feature Card */}
            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('Fake Call')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>📱</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>Fake Call</Text>
                  <Text style={styles.featureDescription}>
                    Schedule a fake call to exit uncomfortable situations
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
             style={styles.featureCard}
             onPress={() => navigation.navigate('CameraEvidence')}
            >
            <View style={styles.featureCardContent}>
            <Text style={styles.featureIcon}>📸</Text>
            <View style={styles.featureTextContainer}>
            <Text style={styles.featureTitle}>Camera Evidence</Text>
            <Text style={styles.featureDescription}>
            Quick photo and video recording for safety
            </Text>
           </View>
           </View>  
           </TouchableOpacity>


            {/* Content Filter Feature Card */}
            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('Content Filter')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>🛡️</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>Content Filter</Text>
                  <Text style={styles.featureDescription}>
                    {contentFilterEnabled
                      ? 'Active - Inappropriate content blocked'
                      : 'Block inappropriate content'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusIndicator,
                    contentFilterEnabled
                      ? styles.activeIndicator
                      : styles.inactiveIndicator,
                  ]}
                >
                  <Text style={styles.statusIndicatorText}>
                    {contentFilterEnabled ? 'ON' : 'OFF'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleFeature('Smart Safety Guide')}
            >
              <View style={styles.featureCardContent}>
                <Text style={styles.featureIcon}>🧠</Text>
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>Smart Safety Guide</Text>
                  <Text style={styles.featureDescription}>
                    Personal safety strategies for women & children
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Removed Settings & Logout section since they're now in the drawer */}
        </ScrollView>

        {/* Side Menu */}
        {renderSideMenu()}

        {/* NEW: App Info Modal */}
        {renderAppInfoModal()}

        {/* NEW: Disclaimer Modal */}
        {renderDisclaimerModal()}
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
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    backgroundColor: '#6A1B9A',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: '#E1BEE7',
    fontWeight: '500',
  },
  userName: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 4,
    flexShrink: 1,
  },
  safetyIndicators: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  safetyBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  heartRateBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
  },
  safetyBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6A1B9A',
  },
  // Menu Button Styles
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  menuLine: {
    width: 18,
    height: 2,
    backgroundColor: '#FFFFFF',
    marginVertical: 2,
    borderRadius: 1,
  },
  statusText: {
    fontSize: 14,
    color: '#E1BEE7',
    fontWeight: '500',
  },
  
  // NEW: Modal Styles for App Info and Disclaimer
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: width * 0.9,
    maxHeight: height * 0.85,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    backgroundColor: '#6A1B9A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 8,
  },
  modalSectionText: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
  modalFooterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6A1B9A',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  modalBackButton: {
    backgroundColor: '#6A1B9A',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBackButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Disclaimer specific styles
  disclaimerHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  disclaimerFooter: {
    fontSize: 14,
    color: '#424242',
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 20,
    fontWeight: '500',
  },

  // Side Menu Styles
  sideMenuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sideMenuBackground: {
    flex: 1,
  },
  sideMenu: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: width * 0.8,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 15,
  },
  sideMenuProfile: {
    backgroundColor: '#6A1B9A',
    paddingHorizontal: 20,
    paddingVertical: 30,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideMenuProfileCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  sideMenuProfileInitials: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6A1B9A',
  },
  sideMenuProfileInfo: {
    flex: 1,
  },
  sideMenuProfileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sideMenuProfileContact: {
    fontSize: 14,
    color: '#E1BEE7',
    fontWeight: '500',
  },
  sideMenuOptions: {
    flex: 1,
    paddingVertical: 20,
  },
  sideMenuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  sideMenuLogoutOption: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginTop: 10,
  },
  sideMenuOptionIcon: {
    fontSize: 22,
    marginRight: 16,
    width: 30,
  },
  sideMenuOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    flex: 1,
  },
  sideMenuLogoutText: {
    color: '#F44336',
  },
  // Emergency contacts badge in side menu
  sideMenuBadgeContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  sideMenuBadge: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  sideMenuBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  sideMenuFooter: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#F5F5F5',
  },
  sideMenuVersionText: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
    fontWeight: '500',
  },
  emergencySection: {
    paddingHorizontal: 24,
    marginTop: -20,
    marginBottom: 30,
  },
  emergencyButton: {
    backgroundColor: '#FF0000',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#FF0000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  emergencyButtonActive: {
    backgroundColor: '#4CAF50',
  },
  emergencyButtonLoading: {
    backgroundColor: '#FF9800',
  },
  emergencyButtonInner: {
    alignItems: 'center',
  },
  emergencyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 1,
  },
  emergencySubtext: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
    maxWidth: 250,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  // Authorities Grid Styles
  authoritiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  authorityButton: {
    width: (width - 72) / 3, // Smaller width for 3 columns
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  authorityIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  authorityName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#424242',
    textAlign: 'center',
    marginBottom: 4,
  },
  authorityNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6A1B9A',
    textAlign: 'center',
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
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
  featureCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 18,
  },
  statusIndicator: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  activeIndicator: {
    backgroundColor: '#4CAF50',
  },
  inactiveIndicator: {
    backgroundColor: '#E0E0E0',
  },
  statusIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default HomeScreen;