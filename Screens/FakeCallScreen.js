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
  Modal,
  TextInput,
  FlatList,
  Image,
  BackHandler,
  Vibration
} from 'react-native';
import { Audio } from 'expo-av';

const { width, height } = Dimensions.get('window');

const FakeCallScreen = ({ navigation }) => {
  const [fakeContacts, setFakeContacts] = useState([]);
  const [isAddContactModalVisible, setIsAddContactModalVisible] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactPhoto, setNewContactPhoto] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedTimer, setSelectedTimer] = useState(null);
  const [isIncomingCallVisible, setIsIncomingCallVisible] = useState(false);
  const [isOngoingCallVisible, setIsOngoingCallVisible] = useState(false);
  const [callStartTime, setCallStartTime] = useState(null);
  const [callDuration, setCallDuration] = useState('00:00');
  const [timerCountdown, setTimerCountdown] = useState(null);
  const [isEditContactModalVisible, setIsEditContactModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [editContactName, setEditContactName] = useState('');
  const [editContactPhone, setEditContactPhone] = useState('');
  const [isKeypadVisible, setIsKeypadVisible] = useState(false);
  
  // Audio states
  const [sound, setSound] = useState(null);
  const [isRingtonePlaying, setIsRingtonePlaying] = useState(false);

  // Call control states
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);

  // Array of ringtone URLs (you can replace these with your own ringtone files)
  const ringtoneUrls = [
    'https://www.soundjay.com/misc/sounds-1015/ringtone_1.mp3',
    'https://www.soundjay.com/misc/sounds-1015/ringtone_2.mp3',
    'https://www.soundjay.com/misc/sounds-1015/ringtone_3.mp3',
    // Add more ringtone URLs or use local files
    // For local files, you would use: require('./assets/ringtones/ringtone1.mp3')
  ];

  const timerOptions = [
    { id: 1, label: 'Immediate', value: 1 },
    { id: 2, label: '5 Seconds', value: 5 },
    { id: 3, label: '10 Seconds', value: 10 },
    { id: 4, label: '30 Seconds', value: 30 },
    { id: 5, label: '1 Minute', value: 60 },
    { id: 6, label: '5 Minutes', value: 300 }
  ];

  useEffect(() => {
    loadFakeContacts();
    setupAudio();
    
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => {
      backHandler.remove();
      cleanupAudio();
    };
  }, []);

  useEffect(() => {
    let interval;
    if (isOngoingCallVisible && callStartTime && !isOnHold) {
      interval = setInterval(() => {
        const now = new Date().getTime();
        const elapsed = Math.floor((now - callStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        setCallDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOngoingCallVisible, callStartTime, isOnHold]);

  useEffect(() => {
    let countdown;
    if (timerCountdown !== null && timerCountdown > 0) {
      countdown = setInterval(() => {
        setTimerCountdown(prev => {
          if (prev <= 1) {
            triggerFakeCall();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdown);
  }, [timerCountdown]);

  // Audio setup
  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.log('Error setting up audio:', error);
    }
  };

  // Play realistic professional ringtone
  const playRandomRingtone = async () => {
    try {
      // Stop any currently playing sound
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      // For web browsers, create a single professional ringtone
      if (typeof window !== 'undefined' && window.AudioContext) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Professional iPhone-style ringtone frequencies
        const createTone = (frequency, startTime, duration, volume = 0.04) => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.value = frequency;
          oscillator.type = 'sine';
          
          // Very smooth envelope
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.1);
          gainNode.gain.linearRampToValueAtTime(volume, startTime + duration - 0.1);
          gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
          
          oscillator.start(startTime);
          oscillator.stop(startTime + duration);
          
          return oscillator;
        };
        
        let currentTime = audioContext.currentTime;
        
        // Professional ringtone pattern (similar to iPhone default)
        for (let cycle = 0; cycle < 6; cycle++) {
          // Main melody notes
          createTone(880, currentTime, 0.3, 0.04);      // A5
          createTone(988, currentTime + 0.3, 0.3, 0.04); // B5
          createTone(1109, currentTime + 0.6, 0.6, 0.04); // C#6
          currentTime += 2.0; // Ring + pause
        }
        
        setIsRingtonePlaying(true);
        
        // Auto stop
        setTimeout(() => {
          setIsRingtonePlaying(false);
        }, 12000);
        
      } else {
        // Gentle vibration for mobile
        Vibration.vibrate([150, 200, 150, 500], true);
        setIsRingtonePlaying(true);
      }

    } catch (error) {
      console.log('Error playing ringtone:', error);
      Vibration.vibrate([150, 200, 150, 500], true);
      setIsRingtonePlaying(true);
    }
  };

  // Stop ringtone
  const stopRingtone = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
      }
      Vibration.cancel();
      setIsRingtonePlaying(false);
    } catch (error) {
      console.log('Error stopping ringtone:', error);
    }
  };

  // Cleanup audio
  const cleanupAudio = async () => {
    try {
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }
      Vibration.cancel();
      setIsRingtonePlaying(false);
    } catch (error) {
      console.log('Error cleaning up audio:', error);
    }
  };

  const handleBackPress = () => {
    if (isOngoingCallVisible || isIncomingCallVisible) {
      endCall();
      return true;
    }
    return false;
  };

  const loadFakeContacts = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const storedContacts = await AsyncStorage.getItem('fakeContacts');
      if (storedContacts) {
        const parsedContacts = JSON.parse(storedContacts);
        setFakeContacts(parsedContacts);
      } else {
        // Add some default contacts
        const defaultContacts = [
          {
            id: '1',
            name: 'Mom',
            phone: '+91 9876543210',
            photo: '',
            dateAdded: new Date().toISOString()
          },
          {
            id: '2',
            name: 'Dad',
            phone: '+91 8765432109',
            photo: '',
            dateAdded: new Date().toISOString()
          }
        ];
        setFakeContacts(defaultContacts);
        saveFakeContacts(defaultContacts);
      }
    } catch (error) {
      console.log('Error loading fake contacts:', error);
      Alert.alert('Error', 'Failed to load fake contacts');
    }
  };

  const saveFakeContacts = async (contacts) => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('fakeContacts', JSON.stringify(contacts));
      setFakeContacts(contacts);
    } catch (error) {
      console.log('Error saving fake contacts:', error);
      Alert.alert('Error', 'Failed to save fake contacts');
    }
  };

  const formatPhoneNumber = (phone) => {
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');
    
    // If it starts with 91, don't add another +91
    if (digits.startsWith('91') && digits.length === 12) {
      return `+${digits}`;
    }
    
    // Limit to 10 digits for Indian numbers
    const limitedDigits = digits.slice(0, 10);
    
    // Add +91 prefix for Indian numbers
    return limitedDigits ? `+91 ${limitedDigits}` : '+91 ';
  };

  const validatePhoneNumber = (phone) => {
    const digits = phone.replace(/\D/g, '');
    // Accept both 10 digit (Indian) and 12 digit (+91) formats
    return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
  };

  const addFakeContact = async () => {
    if (!newContactName.trim()) {
      Alert.alert('Validation Error', 'Please enter contact name');
      return;
    }

    if (!validatePhoneNumber(newContactPhone)) {
      Alert.alert('Validation Error', 'Please enter a valid 10-digit Indian phone number');
      return;
    }

    // Check for duplicate names
    const isDuplicate = fakeContacts.some(contact => 
      contact.name.toLowerCase() === newContactName.trim().toLowerCase()
    );

    if (isDuplicate) {
      Alert.alert('Duplicate Contact', 'A contact with this name already exists');
      return;
    }

    try {
      const newContact = {
        id: Date.now().toString(),
        name: newContactName.trim(),
        phone: newContactPhone.trim(),
        photo: newContactPhoto.trim(),
        dateAdded: new Date().toISOString()
      };

      const updatedContacts = [...fakeContacts, newContact];
      await saveFakeContacts(updatedContacts);

      // Reset form
      setNewContactName('');
      setNewContactPhone('+91 ');
      setNewContactPhoto('');
      setIsAddContactModalVisible(false);

      Alert.alert('Success', 'Fake contact created successfully!');
    } catch (error) {
      console.log('Error adding contact:', error);
      Alert.alert('Error', 'Failed to create contact. Please try again.');
    }
  };

  const deleteFakeContact = (contactId) => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to delete this fake contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedContacts = fakeContacts.filter(contact => contact.id !== contactId);
              await saveFakeContacts(updatedContacts);
              Alert.alert('Success', 'Contact deleted successfully!');
            } catch (error) {
              console.log('Error deleting contact:', error);
              Alert.alert('Error', 'Failed to delete contact');
            }
          }
        }
      ]
    );
  };

  const editFakeContact = (contact) => {
    setEditingContact(contact);
    setEditContactName(contact.name);
    setEditContactPhone(contact.phone);
    setIsEditContactModalVisible(true);
  };

  const saveEditedContact = async () => {
    if (!editContactName.trim()) {
      Alert.alert('Validation Error', 'Please enter contact name');
      return;
    }

    if (!validatePhoneNumber(editContactPhone)) {
      Alert.alert('Validation Error', 'Please enter a valid phone number');
      return;
    }

    // Check for duplicate names (excluding current contact)
    const isDuplicate = fakeContacts.some(contact => 
      contact.id !== editingContact.id && 
      contact.name.toLowerCase() === editContactName.trim().toLowerCase()
    );

    if (isDuplicate) {
      Alert.alert('Duplicate Contact', 'A contact with this name already exists');
      return;
    }

    try {
      const updatedContacts = fakeContacts.map(contact => 
        contact.id === editingContact.id 
          ? { 
              ...contact, 
              name: editContactName.trim(), 
              phone: editContactPhone.trim(),
              dateModified: new Date().toISOString()
            }
          : contact
      );
      
      await saveFakeContacts(updatedContacts);
      
      // Reset form
      setEditContactName('');
      setEditContactPhone('+91 ');
      setEditingContact(null);
      setIsEditContactModalVisible(false);
      
      Alert.alert('Success', 'Contact updated successfully!');
    } catch (error) {
      console.log('Error updating contact:', error);
      Alert.alert('Error', 'Failed to update contact. Please try again.');
    }
  };

  const selectContactAndTimer = (contact, timer) => {
    setSelectedContact(contact);
    setSelectedTimer(timer);
    setTimerCountdown(timer.value);
    
    Alert.alert(
      'Fake Call Scheduled',
      `You will receive a fake call from ${contact.name} in ${timer.label.toLowerCase()}`,
      [
        { 
          text: 'Cancel', 
          onPress: () => {
            setTimerCountdown(null);
            setSelectedTimer(null);
            setSelectedContact(null);
          }
        },
        { text: 'OK' }
      ]
    );
  };

  const triggerFakeCall = async () => {
    if (selectedContact) {
      setIsIncomingCallVisible(true);
      // Start playing ringtone and vibration
      await playRandomRingtone();
    }
    setTimerCountdown(null);
  };

  const answerCall = async () => {
    await stopRingtone();
    setIsIncomingCallVisible(false);
    setIsOngoingCallVisible(true);
    setCallStartTime(new Date().getTime());
    setCallDuration('00:00');
  };

  const declineCall = async () => {
    await stopRingtone();
    setIsIncomingCallVisible(false);
    resetCallState();
  };

  const endCall = async () => {
    await stopRingtone();
    setIsOngoingCallVisible(false);
    setIsIncomingCallVisible(false);
    resetCallState();
  };

  const resetCallState = () => {
    setCallStartTime(null);
    setCallDuration('00:00');
    setSelectedContact(null);
    setSelectedTimer(null);
    setTimerCountdown(null);
    setIsMuted(false);
    setIsSpeakerOn(false);
    setIsVideoOn(false);
    setIsOnHold(false);
    setIsKeypadVisible(false);
  };

  const closeAddContactModal = () => {
    setIsAddContactModalVisible(false);
    setNewContactName('');
    setNewContactPhone('+91 ');
    setNewContactPhoto('');
  };

  const closeEditContactModal = () => {
    setIsEditContactModalVisible(false);
    setEditContactName('');
    setEditContactPhone('+91 ');
    setEditingContact(null);
  };

  // Call control functions
  const toggleMute = () => {
    setIsMuted(!isMuted);
    // Add visual feedback
    setTimeout(() => {
      Alert.alert(
        isMuted ? 'Microphone On' : 'Microphone Muted',
        isMuted ? 'You can now speak' : 'Your microphone is muted'
      );
    }, 100);
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
    setTimeout(() => {
      Alert.alert(
        isSpeakerOn ? 'Speaker Off' : 'Speaker On',
        isSpeakerOn ? 'Audio switched to earpiece' : 'Audio switched to speaker'
      );
    }, 100);
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    setTimeout(() => {
      Alert.alert(
        isVideoOn ? 'Video Off' : 'Video On',
        isVideoOn ? 'Video call disabled' : 'Video call enabled'
      );
    }, 100);
  };

  const toggleHold = () => {
    setIsOnHold(!isOnHold);
    setTimeout(() => {
      Alert.alert(
        isOnHold ? 'Call Resumed' : 'Call On Hold',
        isOnHold ? 'Call is now active' : 'Call has been placed on hold'
      );
    }, 100);
  };

  const showAddCall = () => {
    Alert.alert(
      'Add Call',
      'This would open your contacts to add another caller to the conference',
      [
        { text: 'Cancel' },
        { text: 'Open Contacts', onPress: () => {} }
      ]
    );
  };

  const handleKeypadPress = (digit) => {
    // Simulate DTMF tone
    Vibration.vibrate(50);
    console.log('Keypad pressed:', digit);
  };

  const renderKeypadButton = (digit, letters = '') => (
    <TouchableOpacity
      style={styles.keypadButton}
      onPress={() => handleKeypadPress(digit)}
    >
      <Text style={styles.keypadDigit}>{digit}</Text>
      {letters && <Text style={styles.keypadLetters}>{letters}</Text>}
    </TouchableOpacity>
  );

  const renderFakeContact = ({ item }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <View style={styles.contactAvatar}>
          {item.photo ? (
            <Image source={{ uri: item.photo }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.contactDetails}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactPhone}>{item.phone}</Text>
        </View>
      </View>
      
      <Text style={styles.timerSectionTitle}>Choose Timer</Text>
      <View style={styles.timerGrid}>
        {timerOptions.map((timer) => (
          <TouchableOpacity
            key={timer.id}
            style={styles.timerButton}
            onPress={() => selectContactAndTimer(item, timer)}
          >
            <Text style={styles.timerButtonText}>{timer.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={styles.contactActions}>
        <TouchableOpacity 
          style={styles.editContactButton}
          onPress={() => editFakeContact(item)}
        >
          <Text style={styles.editContactText}>✏️</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.deleteContactButton}
          onPress={() => deleteFakeContact(item.id)}
        >
          <Text style={styles.deleteContactText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Fake Call</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Countdown Banner */}
        {timerCountdown !== null && (
          <View style={styles.countdownBanner}>
            <Text style={styles.countdownText}>
              Fake call incoming in {timerCountdown} seconds...
            </Text>
            <TouchableOpacity 
              style={styles.cancelCountdownButton}
              onPress={() => {
                setTimerCountdown(null);
                setSelectedTimer(null);
                setSelectedContact(null);
              }}
            >
              <Text style={styles.cancelCountdownText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Ringtone Status Indicator */}
        {isRingtonePlaying && (
          <View style={styles.ringtoneStatusBanner}>
            <Text style={styles.ringtoneStatusText}>
              📳 Ringtone playing...
            </Text>
          </View>
        )}

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* How It Works Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How Fake Call Works</Text>
            <Text style={styles.description}>
              Create fake contacts and set a timer. When the timer expires, you'll receive a realistic fake call with ringtone and vibration that can help you exit uncomfortable situations safely.
            </Text>
          </View>

          {/* Add Contact Button */}
          <TouchableOpacity 
            style={styles.addContactButton}
            onPress={() => {
              setNewContactPhone('+91 ');
              setIsAddContactModalVisible(true);
            }}
          >
            <Text style={styles.addContactIcon}>+</Text>
            <Text style={styles.addContactText}>Create New Contact</Text>
          </TouchableOpacity>

          {/* Contacts List */}
          {fakeContacts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📱</Text>
              <Text style={styles.emptyStateTitle}>No Fake Contacts</Text>
              <Text style={styles.emptyStateDescription}>
                Create fake contacts to use the Guard Call feature. This helps you exit uncomfortable situations safely.
              </Text>
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={() => {
                  setNewContactPhone('+91 ');
                  setIsAddContactModalVisible(true);
                }}
              >
                <Text style={styles.emptyStateButtonText}>Create First Contact</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={fakeContacts}
              renderItem={renderFakeContact}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          )}
        </ScrollView>

        {/* Add Contact Modal */}
        <Modal
          visible={isAddContactModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={closeAddContactModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Fake Contact</Text>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={closeAddContactModal}
                >
                  <Text style={styles.modalCloseButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Contact Name *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter contact name"
                    placeholderTextColor="#9E9E9E"
                    value={newContactName}
                    onChangeText={setNewContactName}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="+91 Phone Number"
                    placeholderTextColor="#9E9E9E"
                    value={newContactPhone}
                    onChangeText={(text) => {
                      const formatted = formatPhoneNumber(text);
                      setNewContactPhone(formatted);
                    }}
                    keyboardType="phone-pad"
                    maxLength={14}
                  />
                </View>

                <Text style={styles.requiredNote}>* Required fields</Text>
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity 
                  style={styles.modalCancelButton}
                  onPress={closeAddContactModal}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.modalSaveButton}
                  onPress={addFakeContact}
                >
                  <Text style={styles.modalSaveButtonText}>Create Contact</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Edit Contact Modal */}
        <Modal
          visible={isEditContactModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={closeEditContactModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Contact</Text>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={closeEditContactModal}
                >
                  <Text style={styles.modalCloseButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Contact Name *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter contact name"
                    placeholderTextColor="#9E9E9E"
                    value={editContactName}
                    onChangeText={setEditContactName}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="+91 Phone Number"
                    placeholderTextColor="#9E9E9E"
                    value={editContactPhone}
                    onChangeText={(text) => {
                      const formatted = formatPhoneNumber(text);
                      setEditContactPhone(formatted);
                    }}
                    keyboardType="phone-pad"
                    maxLength={14}
                  />
                </View>

                <Text style={styles.requiredNote}>* Required fields</Text>
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity 
                  style={styles.modalCancelButton}
                  onPress={closeEditContactModal}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.modalSaveButton}
                  onPress={saveEditedContact}
                >
                  <Text style={styles.modalSaveButtonText}>Update Contact</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Incoming Call Modal */}
        <Modal
          visible={isIncomingCallVisible}
          animationType="slide"
          transparent={false}
          onRequestClose={declineCall}
        >
          <View style={styles.incomingCallScreen}>
            <StatusBar barStyle="light-content" backgroundColor="#000000" />
            
            <View style={styles.incomingCallHeader}>
              <Text style={styles.incomingCallStatus}>Incoming call</Text>
              {isRingtonePlaying && (
                <Text style={styles.ringtoneIndicator}>🔊 Ringtone</Text>
              )}
            </View>

            <View style={styles.callerInfo}>
              <View style={styles.callerAvatar}>
                {selectedContact?.photo ? (
                  <Image source={{ uri: selectedContact.photo }} style={styles.callerAvatarImage} />
                ) : (
                  <Text style={styles.callerAvatarText}>
                    {selectedContact?.name?.charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <Text style={styles.callerName}>{selectedContact?.name}</Text>
              <Text style={styles.callerNumber}>{selectedContact?.phone}</Text>
            </View>

            <View style={styles.incomingCallButtons}>
              <TouchableOpacity 
                style={styles.declineCallButton}
                onPress={declineCall}
              >
                <Text style={styles.callButtonIcon}>📞</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.answerCallButton}
                onPress={answerCall}
              >
                <Text style={styles.callButtonIcon}>📞</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.callOptions}>
              <TouchableOpacity style={styles.callOptionButton}>
                <Text style={styles.callOptionText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.callOptionButton}>
                <Text style={styles.callOptionText}>Remind me</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Enhanced Ongoing Call Modal */}
        <Modal
          visible={isOngoingCallVisible}
          animationType="slide"
          transparent={false}
          onRequestClose={endCall}
        >
          <View style={styles.ongoingCallScreen}>
            <StatusBar barStyle="light-content" backgroundColor="#000000" />
            
            {/* Call Header */}
            <View style={styles.ongoingCallHeader}>
              <TouchableOpacity 
                style={styles.minimizeButton}
                onPress={() => {
                  Alert.alert(
                    'Call Active',
                    'The call will continue in the background',
                    [
                      { text: 'Continue Call' },
                      { text: 'End Call', onPress: endCall }
                    ]
                  );
                }}
              >
                <Text style={styles.minimizeButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.callStatusText}>
                {isOnHold ? 'Call on Hold' : 'Call Active'}
              </Text>
              <View style={styles.headerSpacer} />
            </View>

            {/* Caller Information */}
            <View style={styles.ongoingCallerInfo}>
              <View style={[styles.ongoingCallerAvatar, isOnHold && styles.avatarOnHold]}>
                {selectedContact?.photo ? (
                  <Image 
                    source={{ uri: selectedContact.photo }} 
                    style={[styles.ongoingCallerAvatarImage, isOnHold && styles.avatarOnHold]} 
                  />
                ) : (
                  <Text style={styles.ongoingCallerAvatarText}>
                    {selectedContact?.name?.charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <Text style={styles.ongoingCallerName}>{selectedContact?.name}</Text>
              <Text style={styles.callTimer}>
                {isOnHold ? 'On Hold' : callDuration}
              </Text>
              <Text style={styles.callQuality}>
                {isSpeakerOn ? '📢 Speaker' : '🔊 Audio'} • HD Quality
              </Text>
            </View>

            {/* Keypad Modal */}
            {isKeypadVisible && (
              <View style={styles.keypadOverlay}>
                <View style={styles.keypadContainer}>
                  <View style={styles.keypadHeader}>
                    <TouchableOpacity 
                      onPress={() => setIsKeypadVisible(false)}
                      style={styles.keypadCloseButton}
                    >
                      <Text style={styles.keypadCloseText}>✕</Text>
                    </TouchableOpacity>
                    <Text style={styles.keypadTitle}>Keypad</Text>
                    <View style={styles.headerSpacer} />
                  </View>
                  
                  <View style={styles.keypadGrid}>
                    <View style={styles.keypadRow}>
                      {renderKeypadButton('1', '')}
                      {renderKeypadButton('2', 'ABC')}
                      {renderKeypadButton('3', 'DEF')}
                    </View>
                    <View style={styles.keypadRow}>
                      {renderKeypadButton('4', 'GHI')}
                      {renderKeypadButton('5', 'JKL')}
                      {renderKeypadButton('6', 'MNO')}
                    </View>
                    <View style={styles.keypadRow}>
                      {renderKeypadButton('7', 'PQRS')}
                      {renderKeypadButton('8', 'TUV')}
                      {renderKeypadButton('9', 'WXYZ')}
                    </View>
                    <View style={styles.keypadRow}>
                      {renderKeypadButton('*', '')}
                      {renderKeypadButton('0', '+')}
                      {renderKeypadButton('#', '')}
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Enhanced Call Controls */}
            <View style={styles.callControlsContainer}>
              {/* First Row of Controls */}
              <View style={styles.callControlRow}>
                <TouchableOpacity 
                  style={[styles.callControlButton, isMuted && styles.activeControlButton]}
                  onPress={toggleMute}
                >
                  <Text style={[styles.callControlIcon, isMuted && styles.activeControlIcon]}>
                    {isMuted ? '🎤' : '🎤'}
                  </Text>
                  <Text style={[styles.callControlText, isMuted && styles.activeControlText]}>
                    {isMuted ? 'Unmute' : 'Mute'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.callControlButton, isKeypadVisible && styles.activeControlButton]}
                  onPress={() => setIsKeypadVisible(!isKeypadVisible)}
                >
                  <Text style={[styles.callControlIcon, isKeypadVisible && styles.activeControlIcon]}>
                    ⌨️
                  </Text>
                  <Text style={[styles.callControlText, isKeypadVisible && styles.activeControlText]}>
                    Keypad
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.callControlButton, isSpeakerOn && styles.activeControlButton]}
                  onPress={toggleSpeaker}
                >
                  <Text style={[styles.callControlIcon, isSpeakerOn && styles.activeControlIcon]}>
                    {isSpeakerOn ? '📢' : '🔊'}
                  </Text>
                  <Text style={[styles.callControlText, isSpeakerOn && styles.activeControlText]}>
                    Speaker
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Second Row of Controls */}
              <View style={styles.callControlRow}>
                <TouchableOpacity 
                  style={styles.callControlButton}
                  onPress={showAddCall}
                >
                  <Text style={styles.callControlIcon}>➕</Text>
                  <Text style={styles.callControlText}>Add Call</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.callControlButton, isVideoOn && styles.activeControlButton]}
                  onPress={toggleVideo}
                >
                  <Text style={[styles.callControlIcon, isVideoOn && styles.activeControlIcon]}>
                    {isVideoOn ? '📹' : '📷'}
                  </Text>
                  <Text style={[styles.callControlText, isVideoOn && styles.activeControlText]}>
                    Video
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.callControlButton}
                  onPress={() => {
                    Alert.alert(
                      'Contacts',
                      'This would open your contacts list',
                      [{ text: 'OK' }]
                    );
                  }}
                >
                  <Text style={styles.callControlIcon}>👥</Text>
                  <Text style={styles.callControlText}>Contacts</Text>
                </TouchableOpacity>
              </View>

              {/* Third Row - Hold Button */}
              <View style={styles.holdButtonRow}>
                <TouchableOpacity 
                  style={[styles.holdButton, isOnHold && styles.activeHoldButton]}
                  onPress={toggleHold}
                >
                  <Text style={[styles.holdButtonIcon, isOnHold && styles.activeHoldButtonIcon]}>
                    {isOnHold ? '▶️' : '⏸️'}
                  </Text>
                  <Text style={[styles.holdButtonText, isOnHold && styles.activeHoldButtonText]}>
                    {isOnHold ? 'Resume' : 'Hold'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* End Call Button */}
            <View style={styles.endCallContainer}>
              <TouchableOpacity 
                style={styles.endCallButton}
                onPress={endCall}
              >
                <Text style={styles.endCallButtonIcon}>📞</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  countdownBanner: {
    backgroundColor: '#E91E63',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    elevation: 4,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  countdownText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  cancelCountdownButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelCountdownText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ringtoneStatusBanner: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  ringtoneStatusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6A1B9A',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
  addContactButton: {
    backgroundColor: '#6A1B9A',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#6A1B9A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addContactIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    marginRight: 12,
    fontWeight: '600',
  },
  addContactText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyStateDescription: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  emptyStateButton: {
    backgroundColor: '#6A1B9A',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyStateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#6A1B9A',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  contactAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6A1B9A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 3,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 14,
    color: '#757575',
  },
  timerSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6A1B9A',
    marginBottom: 12,
  },
  timerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  timerButton: {
    backgroundColor: '#E1BEE7',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
    marginBottom: 8,
    elevation: 2,
  },
  timerButtonText: {
    fontSize: 12,
    color: '#6A1B9A',
    fontWeight: '700',
  },
  contactActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
  },
  editContactButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 2,
    marginRight: 8,
    alignItems: 'center',
    width: 40,
    height: 35,
    justifyContent: 'center',
  },
  editContactText: {
    fontSize: 16,
    color: '#1976D2',
  },
  deleteContactButton: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 2,
    alignItems: 'center',
    width: 40,
    height: 35,
    justifyContent: 'center',
  },
  deleteContactText: {
    fontSize: 16,
    color: '#F44336',
  },
  
  // Modal Styles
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
    shadowOffset: { width: 0, height: 10 },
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
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#424242',
  },
  requiredNote: {
    fontSize: 12,
    color: '#757575',
    fontStyle: 'italic',
    marginTop: 10,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
  },
  modalSaveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 8,
    backgroundColor: '#6A1B9A',
    alignItems: 'center',
  },
  modalSaveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Incoming Call Screen Styles
  incomingCallScreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  incomingCallHeader: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
  },
  incomingCallStatus: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  ringtoneIndicator: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 5,
    fontWeight: '600',
  },
  callerInfo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  callerAvatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#6A1B9A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 10,
  },
  callerAvatarImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  callerAvatarText: {
    fontSize: 60,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  callerName: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
    marginBottom: 8,
    textAlign: 'center',
  },
  callerNumber: {
    fontSize: 18,
    color: '#FFFFFF',
    opacity: 0.7,
    textAlign: 'center',
  },
  incomingCallButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 80,
    paddingBottom: 60,
  },
  declineCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  answerCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  callButtonIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  callOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  callOptionButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 10,
  },
  callOptionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  // Enhanced Ongoing Call Screen Styles
  ongoingCallScreen: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  ongoingCallHeader: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  minimizeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  minimizeButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  callStatusText: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
    fontWeight: '500',
  },
  ongoingCallerInfo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  ongoingCallerAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#6A1B9A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 8,
  },
  avatarOnHold: {
    opacity: 0.6,
  },
  ongoingCallerAvatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  ongoingCallerAvatarText: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  ongoingCallerName: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '300',
    marginBottom: 8,
    textAlign: 'center',
  },
  callTimer: {
    fontSize: 18,
    color: '#FFFFFF',
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 4,
  },
  callQuality: {
    fontSize: 14,
    color: '#4CAF50',
    textAlign: 'center',
  },

  // Enhanced Call Controls
  callControlsContainer: {
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  callControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 25,
  },
  callControlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  activeControlButton: {
    backgroundColor: '#6A1B9A',
  },
  callControlIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  activeControlIcon: {
    color: '#FFFFFF',
  },
  callControlText: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
    fontWeight: '500',
  },
  activeControlText: {
    color: '#FFFFFF',
    opacity: 1,
  },

  // Hold Button
  holdButtonRow: {
    alignItems: 'center',
    marginBottom: 20,
  },
  holdButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  activeHoldButton: {
    backgroundColor: '#FF9800',
  },
  holdButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  activeHoldButtonIcon: {
    color: '#FFFFFF',
  },
  holdButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.7,
    fontWeight: '500',
  },
  activeHoldButtonText: {
    color: '#FFFFFF',
    opacity: 1,
  },

  // End Call Button
  endCallContainer: {
    alignItems: 'center',
    paddingBottom: 50,
  },
  endCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  endCallButtonIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },

  // Keypad Styles
  keypadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  keypadContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    padding: 20,
    width: width * 0.8,
  },
  keypadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  keypadCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keypadCloseText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  keypadTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  keypadGrid: {
    alignItems: 'center',
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    width: '100%',
  },
  keypadButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  keypadDigit: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '400',
  },
  keypadLetters: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.6,
    marginTop: 2,
  },
});

export default FakeCallScreen;