import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  TextInput,
  Modal,
  SafeAreaView,
  Linking,
  Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const EmergencyContacts = ({ navigation }) => {
  const [contacts, setContacts] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    relationship: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Relationship options for dropdown
  const relationshipOptions = [
    'Family Member',
    'Friend',
    'Colleague',
    'Neighbor',
    'Guardian',
    'Spouse/Partner',
    'Parent',
    'Sibling',
    'Child',
    'Other',
  ];

  useEffect(() => {
    loadContacts();
  }, []);

  // Load contacts from AsyncStorage
  const loadContacts = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const storedContacts = await AsyncStorage.getItem('emergencyContacts');
      if (storedContacts) {
        const parsedContacts = JSON.parse(storedContacts);
        setContacts(parsedContacts);
      }
    } catch (error) {
      console.log('Error loading contacts:', error);
      Alert.alert('Error', 'Failed to load emergency contacts');
    }
  };

  // Save contacts to AsyncStorage
  const saveContacts = async (updatedContacts) => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('emergencyContacts', JSON.stringify(updatedContacts));
      setContacts(updatedContacts);
    } catch (error) {
      console.log('Error saving contacts:', error);
      Alert.alert('Error', 'Failed to save emergency contacts');
    }
  };

  // Validate phone number
  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[\d\s\+\-\(\)]{10,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  // Validate email
  const validateEmail = (email) => {
    if (!email) return true; // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Open modal for adding new contact
  const openAddContactModal = () => {
    setEditingContact(null);
    setFormData({
      name: '',
      phone: '',
      relationship: '',
      email: '',
    });
    setModalVisible(true);
  };

  // Open modal for editing existing contact
  const openEditContactModal = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone,
      relationship: contact.relationship,
      email: contact.email || '',
    });
    setModalVisible(true);
  };

  // Close modal and reset form
  const closeModal = () => {
    setModalVisible(false);
    setEditingContact(null);
    setFormData({
      name: '',
      phone: '',
      relationship: '',
      email: '',
    });
  };

  // Save contact (add or update)
  const saveContact = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Please enter a contact name');
      return;
    }

    if (!formData.phone.trim()) {
      Alert.alert('Validation Error', 'Please enter a phone number');
      return;
    }

    if (!validatePhoneNumber(formData.phone)) {
      Alert.alert('Validation Error', 'Please enter a valid phone number');
      return;
    }

    if (formData.email && !validateEmail(formData.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return;
    }

    if (!formData.relationship.trim()) {
      Alert.alert('Validation Error', 'Please select a relationship');
      return;
    }

    setLoading(true);

    try {
      const updatedContacts = [...contacts];
      const contactData = {
        id: editingContact ? editingContact.id : Date.now().toString(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        relationship: formData.relationship.trim(),
        email: formData.email.trim(),
        dateAdded: editingContact ? editingContact.dateAdded : new Date().toISOString(),
        dateModified: new Date().toISOString(),
      };

      if (editingContact) {
        // Update existing contact
        const index = updatedContacts.findIndex(c => c.id === editingContact.id);
        if (index !== -1) {
          updatedContacts[index] = contactData;
        }
      } else {
        // Add new contact
        updatedContacts.push(contactData);
      }

      await saveContacts(updatedContacts);
      closeModal();
      
      Alert.alert(
        'Success',
        editingContact ? 'Contact updated successfully' : 'Contact added successfully'
      );
    } catch (error) {
      console.log('Error saving contact:', error);
      Alert.alert('Error', 'Failed to save contact. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Delete contact
  const deleteContact = (contactToDelete) => {
    Alert.alert(
      'Delete Contact',
      `Are you sure you want to delete ${contactToDelete.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedContacts = contacts.filter(c => c.id !== contactToDelete.id);
              await saveContacts(updatedContacts);
              Alert.alert('Success', 'Contact deleted successfully');
            } catch (error) {
              console.log('Error deleting contact:', error);
              Alert.alert('Error', 'Failed to delete contact');
            }
          },
        },
      ]
    );
  };

  // Call contact
  const callContact = (phone) => {
    const phoneNumber = `tel:${phone}`;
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

  // Send SMS
  const sendSMS = (phone) => {
    const smsURL = `sms:${phone}`;
    Linking.canOpenURL(smsURL)
      .then(supported => {
        if (supported) {
          Linking.openURL(smsURL);
        } else {
          Alert.alert('Error', 'SMS not available');
        }
      })
      .catch(err => {
        console.log('Error opening SMS:', err);
        Alert.alert('Error', 'Could not open SMS');
      });
  };

  // Filter contacts based on search query
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.phone.includes(searchQuery) ||
    contact.relationship.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Render relationship selector
  const renderRelationshipSelector = () => (
    <View style={styles.relationshipContainer}>
      <Text style={styles.inputLabel}>Relationship</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.relationshipScroll}
        contentContainerStyle={styles.relationshipScrollContent}
      >
        {relationshipOptions.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.relationshipChip,
              formData.relationship === option && styles.relationshipChipSelected
            ]}
            onPress={() => setFormData({...formData, relationship: option})}
          >
            <Text style={[
              styles.relationshipChipText,
              formData.relationship === option && styles.relationshipChipTextSelected
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // Render contact card - Mobile optimized
  const renderContactCard = (contact) => (
    <View key={contact.id} style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View style={styles.contactInitialContainer}>
          <Text style={styles.contactInitial}>
            {contact.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName} numberOfLines={1}>
            {contact.name}
          </Text>
          <Text style={styles.contactRelationship} numberOfLines={1}>
            {contact.relationship}
          </Text>
          <Text style={styles.contactPhone} numberOfLines={1}>
            {contact.phone}
          </Text>
          {contact.email ? (
            <Text style={styles.contactEmail} numberOfLines={1}>
              {contact.email}
            </Text>
          ) : null}
        </View>
      </View>
      
      {/* Action buttons in a separate row for mobile */}
      <View style={styles.contactActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => callContact(contact.phone)}
        >
          <Text style={styles.actionButtonText}>📞</Text>
          <Text style={styles.actionButtonLabel}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => sendSMS(contact.phone)}
        >
          <Text style={styles.actionButtonText}>💬</Text>
          <Text style={styles.actionButtonLabel}>SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => openEditContactModal(contact)}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
          <Text style={styles.actionButtonLabel}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteContact(contact)}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
          <Text style={styles.actionButtonLabel}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render add/edit modal - Mobile optimized
  const renderModal = () => (
    <Modal
      visible={modalVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={closeModal}
            >
              <Text style={styles.modalCloseButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            style={styles.modalContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter full name"
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                autoCapitalize="words"
              />
            </View>

            {/* Phone Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter phone number"
                value={formData.phone}
                onChangeText={(text) => setFormData({...formData, phone: text})}
                keyboardType="phone-pad"
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter email address"
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Relationship Selector */}
            {renderRelationshipSelector()}

            <Text style={styles.requiredNote}>* Required fields</Text>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={closeModal}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalSaveButton, loading && styles.modalSaveButtonDisabled]}
              onPress={saveContact}
              disabled={loading}
            >
              <Text style={styles.modalSaveButtonText}>
                {loading ? 'Saving...' : editingContact ? 'Update' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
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
          <Text style={styles.headerTitle} numberOfLines={1}>
            Emergency Contacts
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddContactModal}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search contacts..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            {contacts.length} contact{contacts.length !== 1 ? 's' : ''} saved
          </Text>
        </View>

        {/* Contacts List */}
        <ScrollView 
          style={styles.contactsList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contactsListContent}
        >
          {filteredContacts.length > 0 ? (
            filteredContacts.map(renderContactCard)
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📇</Text>
              <Text style={styles.emptyStateTitle}>
                {contacts.length === 0 ? 'No Emergency Contacts' : 'No matching contacts'}
              </Text>
              <Text style={styles.emptyStateDescription}>
                {contacts.length === 0 
                  ? 'Add your trusted contacts for emergency situations'
                  : 'Try adjusting your search terms'
                }
              </Text>
              {contacts.length === 0 && (
                <TouchableOpacity
                  style={styles.emptyStateButton}
                  onPress={openAddContactModal}
                >
                  <Text style={styles.emptyStateButtonText}>Add First Contact</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>

        {/* Emergency Help Text */}
        <View style={styles.helpContainer}>
          <Text style={styles.helpText}>
            💡 These contacts will receive your emergency alerts with location when you activate SOS
          </Text>
        </View>

        {/* Modal */}
        {renderModal()}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 20,
    color: '#6A1B9A',
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  statsText: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
  },
  contactsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  contactsListContent: {
    paddingBottom: 20,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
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
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  contactInitialContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6A1B9A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 4,
  },
  contactRelationship: {
    fontSize: 14,
    color: '#6A1B9A',
    fontWeight: '500',
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 2,
  },
  contactEmail: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  contactActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 4,
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    fontSize: 16,
    marginBottom: 4,
  },
  actionButtonLabel: {
    fontSize: 11,
    color: '#757575',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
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
  helpContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#E8F5E8',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  helpText: {
    fontSize: 12,
    color: '#4CAF50',
    textAlign: 'center',
    lineHeight: 16,
  },
  // Modal Styles - Mobile optimized
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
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
    fontSize: 16,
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
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  inputGroup: {
    marginBottom: 16,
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
    minHeight: 48,
  },
  relationshipContainer: {
    marginBottom: 16,
  },
  relationshipScroll: {
    marginTop: 8,
  },
  relationshipScrollContent: {
    paddingRight: 16,
  },
  relationshipChip: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 36,
    justifyContent: 'center',
  },
  relationshipChipSelected: {
    backgroundColor: '#6A1B9A',
    borderColor: '#6A1B9A',
  },
  relationshipChipText: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
  },
  relationshipChipTextSelected: {
    color: '#FFFFFF',
  },
  requiredNote: {
    fontSize: 12,
    color: '#757575',
    fontStyle: 'italic',
    marginTop: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 16,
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
    minHeight: 48,
    justifyContent: 'center',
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
    minHeight: 48,
    justifyContent: 'center',
  },
  modalSaveButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  modalSaveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default EmergencyContacts;