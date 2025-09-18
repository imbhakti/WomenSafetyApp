import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
  TextInput,
  Alert,
  Picker
} from 'react-native';



const MedicalProfile = ({ navigation }) => {
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergies, setAllergies] = useState([]);
  const [selectedAllergy, setSelectedAllergy] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [conditions, setConditions] = useState([]);
  const [selectedCondition, setSelectedCondition] = useState('');
  const [medications, setMedications] = useState([]);
  const [currentMedication, setCurrentMedication] = useState('');
  const [emergencyNote, setEmergencyNote] = useState('');

  // Common allergies and conditions
  const commonAllergies = [
    'None',
    'Penicillin',
    'Aspirin',
    'Ibuprofen',
    'Sulfa Drugs',
    'Codeine',
    'Latex',
    'Insect Stings',
    'Peanuts',
    'Tree Nuts',
    'Shellfish',
    'Eggs',
    'Milk',
    'Soy',
    'Wheat',
    'Dust Mites',
    'Pollen',
    'Mold',
    'Pet Dander',
    'Other'
  ];

  const commonConditions = [
    'None',
    'Diabetes',
    'Hypertension',
    'Asthma',
    'Heart Disease',
    'Epilepsy',
    'Arthritis',
    'Thyroid Disorder',
    'Anemia',
    'Cancer',
    'HIV/AIDS',
    'Hepatitis',
    'Tuberculosis',
    'Stroke',
    'Kidney Disease',
    'Liver Disease',
    'Mental Health Disorder',
    'Autoimmune Disease',
    'Other'
  ];

  useEffect(() => {
    // Load saved medical data
    const loadMedicalData = async () => {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const savedData = await AsyncStorage.getItem('medicalProfile');
        if (savedData) {
          const data = JSON.parse(savedData);
          setBloodGroup(data.bloodGroup || '');
          setAllergies(data.allergies || []);
          setMedicalNotes(data.medicalNotes || '');
          setAge(data.age || '');
          setWeight(data.weight || '');
          setHeight(data.height || '');
          setConditions(data.conditions || []);
          setMedications(data.medications || []);
          setEmergencyNote(data.emergencyNote || '');
        }
      } catch (error) {
        console.log('Error loading medical data:', error);
      }
    };

    loadMedicalData();
  }, []);

  const saveMedicalData = async () => {
    try {
      const medicalData = {
        bloodGroup,
        allergies,
        medicalNotes,
        age,
        weight,
        height,
        conditions,
        medications,
        emergencyNote
      };

      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('medicalProfile', JSON.stringify(medicalData));
      Alert.alert('Success', 'Medical profile saved successfully!');
    } catch (error) {
      console.log('Error saving medical data:', error);
      Alert.alert('Error', 'Failed to save medical profile');
    }
  };

  const addAllergy = () => {
    if (selectedAllergy && selectedAllergy !== 'None' && !allergies.includes(selectedAllergy)) {
      setAllergies([...allergies, selectedAllergy]);
      setSelectedAllergy('');
    }
  };

  const removeAllergy = (allergy) => {
    setAllergies(allergies.filter(a => a !== allergy));
  };

  const addCondition = () => {
    if (selectedCondition && selectedCondition !== 'None' && !conditions.includes(selectedCondition)) {
      setConditions([...conditions, selectedCondition]);
      setSelectedCondition('');
    }
  };

  const removeCondition = (condition) => {
    setConditions(conditions.filter(c => c !== condition));
  };

  const addMedication = () => {
    if (currentMedication && currentMedication.trim() !== '' && !medications.includes(currentMedication)) {
      setMedications([...medications, currentMedication]);
      setCurrentMedication('');
    }
  };

  const removeMedication = (medication) => {
    setMedications(medications.filter(m => m !== medication));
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
            <Text style={styles.headerTitle}>Medical Profile</Text>
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={saveMedicalData}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>

          {/* Basic Health Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Health Information</Text>
            
            <View style={styles.row}>
              <View style={styles.inputGroupHalf}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={age}
                  onChangeText={setAge}
                  placeholder="Age"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroupHalf}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  placeholder="Weight"
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput
                style={styles.input}
                value={height}
                onChangeText={setHeight}
                placeholder="Height"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Blood Group</Text>
              <View style={styles.bloodGroupOptions}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map(group => (
                  <TouchableOpacity
                    key={group}
                    style={[
                      styles.bloodGroupOption,
                      bloodGroup === group && styles.bloodGroupOptionSelected
                    ]}
                    onPress={() => setBloodGroup(group)}
                  >
                    <Text style={[
                      styles.bloodGroupOptionText,
                      bloodGroup === group && styles.bloodGroupOptionTextSelected
                    ]}>
                      {group}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Allergies Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Allergies</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Add Allergy</Text>
              <View style={styles.dropdownContainer}>
                <Picker
                  selectedValue={selectedAllergy}
                  style={styles.dropdown}
                  onValueChange={(itemValue) => setSelectedAllergy(itemValue)}
                >
                  {commonAllergies.map((allergy, index) => (
                    <Picker.Item key={index} label={allergy} value={allergy} />
                  ))}
                </Picker>
                <TouchableOpacity style={styles.addItemButton} onPress={addAllergy}>
                  <Text style={styles.addItemButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>

            {allergies.length > 0 && (
              <View style={styles.itemsList}>
                <Text style={styles.label}>Current Allergies:</Text>
                {allergies.map((allergy, index) => (
                  <View key={index} style={styles.itemTag}>
                    <Text style={styles.itemTagText}>{allergy}</Text>
                    <TouchableOpacity onPress={() => removeAllergy(allergy)}>
                      <Text style={styles.removeItem}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Medical Conditions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medical Conditions</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Add Condition</Text>
              <View style={styles.dropdownContainer}>
                <Picker
                  selectedValue={selectedCondition}
                  style={styles.dropdown}
                  onValueChange={(itemValue) => setSelectedCondition(itemValue)}
                >
                  {commonConditions.map((condition, index) => (
                    <Picker.Item key={index} label={condition} value={condition} />
                  ))}
                </Picker>
                <TouchableOpacity style={styles.addItemButton} onPress={addCondition}>
                  <Text style={styles.addItemButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>

            {conditions.length > 0 && (
              <View style={styles.itemsList}>
                <Text style={styles.label}>Current Conditions:</Text>
                {conditions.map((condition, index) => (
                  <View key={index} style={styles.itemTag}>
                    <Text style={styles.itemTagText}>{condition}</Text>
                    <TouchableOpacity onPress={() => removeCondition(condition)}>
                      <Text style={styles.removeItem}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Medications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Medications</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Add Medication</Text>
              <View style={styles.medicationInputContainer}>
                <TextInput
                  style={styles.medicationInput}
                  value={currentMedication}
                  onChangeText={setCurrentMedication}
                  placeholder="Medication name"
                />
                <TouchableOpacity style={styles.addItemButton} onPress={addMedication}>
                  <Text style={styles.addItemButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>

            {medications.length > 0 && (
              <View style={styles.itemsList}>
                <Text style={styles.label}>Current Medications:</Text>
                {medications.map((medication, index) => (
                  <View key={index} style={styles.itemTag}>
                    <Text style={styles.itemTagText}>{medication}</Text>
                    <TouchableOpacity onPress={() => removeMedication(medication)}>
                      <Text style={styles.removeItem}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Emergency Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Medical Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Additional Medical Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={medicalNotes}
                onChangeText={setMedicalNotes}
                placeholder="Important medical information for emergencies"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Emergency Instructions</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={emergencyNote}
                onChangeText={setEmergencyNote}
                placeholder="Specific instructions for emergency responders"
                multiline
                numberOfLines={3}
              />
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
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputGroupHalf: {
    width: '48%',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  bloodGroupOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bloodGroupOption: {
    width: '22%',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  bloodGroupOptionSelected: {
    backgroundColor: '#6A1B9A',
  },
  bloodGroupOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
  },
  bloodGroupOptionTextSelected: {
    color: '#FFFFFF',
  },
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdown: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginRight: 10,
  },
  medicationInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  medicationInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    marginRight: 10,
  },
  addItemButton: {
    backgroundColor: '#6A1B9A',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addItemButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  itemsList: {
    marginTop: 10,
  },
  itemTag: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E1BEE7',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  itemTagText: {
    color: '#4A148C',
    fontWeight: '500',
  },
  removeItem: {
    color: '#F44336',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default MedicalProfile;