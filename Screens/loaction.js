// screens/SOSButtonScreen.js
import React, { useState } from 'react';
import {
  View,
  Button,
  Alert,
  StyleSheet,
  Linking,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';

export default function SOSButtonScreen() {
  const [loading, setLoading] = useState(false);

  const handleEmergencyPress = async () => {
    setLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required.');
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const locationURL = `https://maps.google.com/?q=${latitude},${longitude}`;
      const message = `Help me! I need assistance. My location: ${locationURL}`;

      const isSMSAvailable = await SMS.isAvailableAsync();
      if (isSMSAvailable) {
        await SMS.sendSMSAsync(['1234567890'], message);
      } else {
        Alert.alert('SMS not available on this device.');
      }

      const emergencyNumber = 'tel:911';
      Linking.openURL(emergencyNumber);
    } catch (error) {
      console.error('SOS Error:', error);
      Alert.alert('Error', 'Something went wrong while sending SOS.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        title={loading ? 'Sending SOS...' : '🚨 SOS'}
        color="red"
        onPress={handleEmergencyPress}
        
        disabled={loading}
      />
      {loading && (
        <ActivityIndicator size="large" color="red" style={{ marginTop: 20 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
});
