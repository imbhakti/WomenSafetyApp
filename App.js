import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './Screens/LoginScreen';
import RegisterScreen from './Screens/RegisterScreen';
import HomeScreen from './Screens/HomeScreen';
import SafetyTipsScreen from './Screens/SafetyTipsScreen';
import ContentFilter from './Screens/ContentFilter';
import SOSScreen from './Screens/SOSScreen';
import FakeCallScreen from './Screens/FakeCallScreen';
import SettingsScreen from './Screens/SettingsScreen';
import CallContacts from './Screens/CallContacts';
import MedicalProfile from './Screens/MedicalProfile';
import HeartRateMonitor from './Screens/HeartRateMonitor';
import SOSEmergency from './Screens/SOSEmergency';
import loaction from './Screens/loaction';
import ProfileScreen from './Screens/ProfileScreen';
import EmergencyContacts from './Screens/EmergencyContacts';
//import JourneyTracking from './Screens/JourneyTracking';
import CameraEvidence from './Screens/CameraEvidence';

const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="SafetyTips" component={SafetyTipsScreen} />
        <Stack.Screen name="ContentFilter" component={ContentFilter} />
        <Stack.Screen name="SOS" component={SOSScreen} />
        <Stack.Screen name="FakeCall" component={FakeCallScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="CallContacts" component={CallContacts} />
        <Stack.Screen name="MedicalProfile" component={MedicalProfile} />
        <Stack.Screen name="HeartRateMonitor" component={HeartRateMonitor} />
        <Stack.Screen name="SOSEmergency" component={SOSEmergency} />
        <Stack.Screen name="loaction" component={loaction} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="EmergencyContacts" component={EmergencyContacts} />
        
        <Stack.Screen name="CameraEvidence" component={CameraEvidence} />
        
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
