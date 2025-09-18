import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Alert, 
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Validation states
  const [nameError, setNameError] = useState('');
  const [ageError, setAgeError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  // Name validation
  const validateName = (name) => {
    if (!name) {
      return 'Full name is required';
    }
    if (name.trim().length < 2) {
      return 'Name must be at least 2 characters long';
    }
    // Only allow letters and spaces
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(name)) {
      return 'Name should only contain letters and spaces';
    }
    if (name.trim().split(' ').length < 2) {
      return 'Please enter your full name (first and last name)';
    }
    return '';
  };

  // Age validation
  const validateAge = (age) => {
    if (!age) {
      return 'Age is required';
    }
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum <= 0) {
      return 'Age must be a valid number greater than 0';
    }
    if (age.length > 2 || ageNum > 99) {
      return 'Age must be a 2-digit number or less';
    }
    if (ageNum < 13) {
      return 'You must be at least 13 years old to register';
    }
    return '';
  };

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email) {
      return 'Email is required';
    }
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address (e.g., abc@gmail.com)';
    }
    return '';
  };

  // Mobile number validation
  const validateMobile = (mobile) => {
    if (!mobile) {
      return 'Mobile number is required';
    }
    if (mobile.length !== 10) {
      return 'Mobile number must be exactly 10 digits';
    }
    const mobileRegex = /^[6-9][0-9]{9}$/;
    if (!mobileRegex.test(mobile)) {
      return 'Please enter a valid Indian mobile number';
    }
    return '';
  };

  // Password validation
  const validatePassword = (password) => {
    if (!password) {
      return 'Password is required';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    if (!hasLetter) {
      return 'Password must contain at least one letter';
    }
    if (!hasNumber) {
      return 'Password must contain at least one number';
    }
    if (!hasSpecial) {
      return 'Password must contain at least one special character (!@#$%^&*(),.?":{}|<>)';
    }
    
    return '';
  };

  // Real-time validation handlers
  const handleNameChange = (text) => {
    // Only allow letters and spaces
    const filteredText = text.replace(/[^a-zA-Z\s]/g, '');
    setName(filteredText);
    if (filteredText) {
      const error = validateName(filteredText);
      setNameError(error);
    } else {
      setNameError('');
    }
  };

  const handleAgeChange = (text) => {
    // Only allow numbers and limit to 2 digits
    const filteredText = text.replace(/[^0-9]/g, '').slice(0, 2);
    setAge(filteredText);
    if (filteredText) {
      const error = validateAge(filteredText);
      setAgeError(error);
    } else {
      setAgeError('');
    }
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (text) {
      const error = validateEmail(text);
      setEmailError(error);
    } else {
      setEmailError('');
    }
  };

  const handleMobileChange = (text) => {
    // Only allow numbers and limit to 10 digits
    const filteredText = text.replace(/[^0-9]/g, '').slice(0, 10);
    setMobileNo(filteredText);
    if (filteredText) {
      const error = validateMobile(filteredText);
      setMobileError(error);
    } else {
      setMobileError('');
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (text) {
      const error = validatePassword(text);
      setPasswordError(error);
    } else {
      setPasswordError('');
    }
    
    // Also validate confirm password if it has value
    if (confirmPassword) {
      if (text !== confirmPassword) {
        setConfirmPasswordError('Passwords do not match');
      } else {
        setConfirmPasswordError('');
      }
    }
  };

  const handleConfirmPasswordChange = (text) => {
    setConfirmPassword(text);
    if (text) {
      if (text !== password) {
        setConfirmPasswordError('Passwords do not match');
      } else {
        setConfirmPasswordError('');
      }
    } else {
      setConfirmPasswordError('');
    }
  };

  // Check if form is valid
  const isFormValid = () => {
    return name.trim() !== '' && 
           age.trim() !== '' && 
           email.trim() !== '' && 
           mobileNo.trim() !== '' && 
           password.trim() !== '' && 
           confirmPassword.trim() !== '' && 
           !nameError && 
           !ageError && 
           !emailError && 
           !mobileError && 
           !passwordError && 
           !confirmPasswordError;
  };

  const showSuccessAlert = () => {
    Alert.alert(
      '🎉 Registration Successful!', 
      'Your account has been created successfully. You can now sign in with your credentials.',
      [
        {
          text: 'Continue to Sign In',
          style: 'default',
          onPress: () => {
            // Navigate to Login screen
            if (navigation) {
              navigation.navigate('Login');
            }
          }
        }
      ],
      { 
        cancelable: false 
      }
    );
  };

  const handleRegister = async () => {
    // Prevent multiple submissions
    if (isLoading) {
      return;
    }

    // Validate all fields
    const nameValidationError = validateName(name);
    const ageValidationError = validateAge(age);
    const emailValidationError = validateEmail(email);
    const mobileValidationError = validateMobile(mobileNo);
    const passwordValidationError = validatePassword(password);
    let confirmPasswordValidationError = '';

    if (!confirmPassword) {
      confirmPasswordValidationError = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      confirmPasswordValidationError = 'Passwords do not match';
    }

    // Set all errors
    setNameError(nameValidationError);
    setAgeError(ageValidationError);
    setEmailError(emailValidationError);
    setMobileError(mobileValidationError);
    setPasswordError(passwordValidationError);
    setConfirmPasswordError(confirmPasswordValidationError);

    // If any validation errors, don't proceed
    if (nameValidationError || ageValidationError || emailValidationError || 
        mobileValidationError || passwordValidationError || confirmPasswordValidationError) {
      Alert.alert('Validation Error', 'Please fix the errors and try again');
      return;
    }

    // Set loading state
    setIsLoading(true);

    try {
      // Proceed with registration
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Here you can also save additional user data (name, age, mobile) to your database
      // For example: await saveUserData(userCredential.user.uid, { name, age, mobileNo });
      
      console.log('User registered successfully:', userCredential.user.uid);
      
      // Show success alert and navigate
      showSuccessAlert();
      
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Registration failed';
      
      switch(error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'This email is already registered. Please use a different email or try logging in.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Please enter a valid email address';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak. Please create a stronger password.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection and try again.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many attempts. Please try again later.';
          break;
        default:
          errorMessage = error.message || 'An unexpected error occurred. Please try again.';
      }
      
      Alert.alert('Registration Error', errorMessage);
    } finally {
      // Reset loading state
      setIsLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (!password) return '#E8E5F3';
    if (passwordError) return '#E8A598';
    
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasLength = password.length >= 6;
    
    const strengthScore = [hasLetter, hasNumber, hasSpecial, hasLength].filter(Boolean).length;
    
    switch(strengthScore) {
      case 1: return '#E8A598'; // Soft coral - Weak
      case 2: return '#F4C2A1'; // Soft peach - Fair
      case 3: return '#E8D5B7'; // Soft gold - Good
      case 4: return '#B8D4C8'; // Soft sage green - Strong
      default: return '#E8E5F3';
    }
  };

  const getPasswordStrengthText = () => {
    if (!password) return '';
    if (passwordError) return 'Weak';
    
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasLength = password.length >= 6;
    
    const strengthScore = [hasLetter, hasNumber, hasSpecial, hasLength].filter(Boolean).length;
    
    switch(strengthScore) {
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      default: return '';
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F6FF" />
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section */}
          <View style={styles.headerContainer}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>🛡️</Text>
            </View>
            <Text style={styles.appTitle}>SafeGuard</Text>
            <Text style={styles.subtitle}>Create your secure account</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            {/* Name Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                placeholder="Enter your full name"
                placeholderTextColor="#A5A3B8"
                value={name}
                onChangeText={handleNameChange}
                style={[
                  styles.input,
                  focusedInput === 'name' && styles.inputFocused,
                  nameError && styles.inputError,
                  !nameError && name && styles.inputSuccess
                ]}
                onFocus={() => setFocusedInput('name')}
                onBlur={() => setFocusedInput(null)}
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                editable={!isLoading}
              />
              {nameError ? (
                <Text style={styles.errorText}>{nameError}</Text>
              ) : name && !nameError ? (
                <Text style={styles.successText}>✓ Valid name</Text>
              ) : null}
            </View>

            {/* Age Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Age *</Text>
              <TextInput
                placeholder="Enter your age"
                placeholderTextColor="#A5A3B8"
                value={age}
                onChangeText={handleAgeChange}
                style={[
                  styles.input,
                  focusedInput === 'age' && styles.inputFocused,
                  ageError && styles.inputError,
                  !ageError && age && styles.inputSuccess
                ]}
                onFocus={() => setFocusedInput('age')}
                onBlur={() => setFocusedInput(null)}
                keyboardType="numeric"
                maxLength={2}
                editable={!isLoading}
              />
              {ageError ? (
                <Text style={styles.errorText}>{ageError}</Text>
              ) : age && !ageError ? (
                <Text style={styles.successText}>✓ Valid age</Text>
              ) : null}
            </View>

            {/* Email Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email Address *</Text>
              <TextInput
                placeholder="Enter your email (e.g., abc@gmail.com)"
                placeholderTextColor="#A5A3B8"
                value={email}
                onChangeText={handleEmailChange}
                style={[
                  styles.input,
                  focusedInput === 'email' && styles.inputFocused,
                  emailError && styles.inputError,
                  !emailError && email && styles.inputSuccess
                ]}
                onFocus={() => setFocusedInput('email')}
                onBlur={() => setFocusedInput(null)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!isLoading}
              />
              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : email && !emailError ? (
                <Text style={styles.successText}>✓ Valid email</Text>
              ) : null}
            </View>

            {/* Mobile Number Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mobile Number *</Text>
              <View style={styles.mobileInputContainer}>
                <View style={styles.countryCodeContainer}>
                  <Text style={styles.flagEmoji}>🇮🇳</Text>
                  <Text style={styles.countryCode}>+91</Text>
                </View>
                <TextInput
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor="#A5A3B8"
                  value={mobileNo}
                  onChangeText={handleMobileChange}
                  style={[
                    styles.mobileInput,
                    focusedInput === 'mobile' && styles.inputFocused,
                    mobileError && styles.inputError,
                    !mobileError && mobileNo.length === 10 && styles.inputSuccess
                  ]}
                  onFocus={() => setFocusedInput('mobile')}
                  onBlur={() => setFocusedInput(null)}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!isLoading}
                />
              </View>
              {mobileError ? (
                <Text style={styles.errorText}>{mobileError}</Text>
              ) : mobileNo.length === 10 && !mobileError ? (
                <Text style={styles.successText}>✓ Valid mobile number</Text>
              ) : (
                <Text style={styles.helperText}>Enter a valid 10-digit Indian mobile number</Text>
              )}
            </View>

            {/* Password Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password *</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  placeholder="Create a strong password"
                  placeholderTextColor="#A5A3B8"
                  value={password}
                  onChangeText={handlePasswordChange}
                  style={[
                    styles.passwordInput,
                    focusedInput === 'password' && styles.inputFocused,
                    passwordError && styles.inputError
                  ]}
                  onFocus={() => setFocusedInput('password')}
                  onBlur={() => setFocusedInput(null)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  editable={!isLoading}
                />
                <TouchableOpacity 
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                  disabled={isLoading}
                >
                  <Text style={styles.eyeIcon}>
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </TouchableOpacity>
              </View>
              
              {/* Password Strength Indicator */}
              {password ? (
                <View style={styles.passwordStrengthContainer}>
                  <View style={styles.strengthBarContainer}>
                    <View 
                      style={[
                        styles.strengthBar, 
                        { backgroundColor: getPasswordStrengthColor() }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.strengthText, { color: getPasswordStrengthColor() }]}>
                    {getPasswordStrengthText()}
                  </Text>
                </View>
              ) : null}
              
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : (
                <Text style={styles.helperText}>
                  Password must contain: letters, numbers, special characters (min 6 chars)
                </Text>
              )}
            </View>

            {/* Confirm Password Field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password *</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  placeholder="Re-enter your password"
                  placeholderTextColor="#A5A3B8"
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
                  style={[
                    styles.passwordInput,
                    focusedInput === 'confirmPassword' && styles.inputFocused,
                    confirmPasswordError && styles.inputError,
                    !confirmPasswordError && confirmPassword && password === confirmPassword && styles.inputSuccess
                  ]}
                  onFocus={() => setFocusedInput('confirmPassword')}
                  onBlur={() => setFocusedInput(null)}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  editable={!isLoading}
                />
                <TouchableOpacity 
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  activeOpacity={0.7}
                  disabled={isLoading}
                >
                  <Text style={styles.eyeIcon}>
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </TouchableOpacity>
              </View>
              {confirmPasswordError ? (
                <Text style={styles.errorText}>{confirmPasswordError}</Text>
              ) : confirmPassword && password === confirmPassword ? (
                <Text style={styles.successText}>✓ Passwords match</Text>
              ) : null}
            </View>

            <TouchableOpacity 
              style={[
                styles.registerButton,
                (!isFormValid() || isLoading) && styles.registerButtonDisabled
              ]} 
              onPress={handleRegister}
              activeOpacity={0.8}
              disabled={!isFormValid() || isLoading}
            >
              <Text style={styles.registerButtonText}>
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Text>
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </View>

            <TouchableOpacity 
              style={styles.loginLink}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              <Text style={styles.loginLinkText}>
                Already have an account? <Text style={styles.loginLinkBold}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Security Info */}
          <View style={styles.securityContainer}>
            <View style={styles.securityItem}>
              <Text style={styles.securityIcon}>🔒</Text>
              <Text style={styles.securityText}>Your data is encrypted and secure</Text>
            </View>
            <View style={styles.securityItem}>
              <Text style={styles.securityIcon}>✓</Text>
              <Text style={styles.securityText}>Strong password protects your account</Text>
            </View>
            <View style={styles.securityItem}>
              <Text style={styles.securityIcon}>📱</Text>
              <Text style={styles.securityText}>Mobile verification for added security</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#8B7EC8',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F0EDFF',
  },
  logoText: {
    fontSize: 34,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#6B5B95',
    marginBottom: 12,
    letterSpacing: 0.8,
  },
  subtitle: {
    fontSize: 17,
    color: '#7D7A8C',
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    shadowColor: '#8B7EC8',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#F5F3FF',
  },
  inputContainer: {
    marginBottom: 22,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5A5A72',
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E5F3',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: '#2D2D3A',
    fontWeight: '400',
  },
  mobileInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E5F3',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 16,
    marginRight: 8,
    minWidth: 80,
  },
  flagEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D3A',
  },
  mobileInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E5F3',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: '#2D2D3A',
    fontWeight: '400',
  },
  passwordInputContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E5F3',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    paddingRight: 50,
    fontSize: 16,
    color: '#2D2D3A',
    fontWeight: '400',
  },
  eyeButton: {
    position: 'absolute',
    right: 14,
    padding: 8,
    zIndex: 1,
  },
  eyeIcon: {
    fontSize: 16,
  },
  inputFocused: {
    borderColor: '#9C89D1',
    backgroundColor: '#FFFFFF',
    shadowColor: '#9C89D1',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  inputError: {
    borderColor: '#E8A598',
    backgroundColor: '#FFF8F7',
  },
  inputSuccess: {
    borderColor: '#B8D4C8',
    backgroundColor: '#F7FBF9',
  },
  errorText: {
    color: '#D67B68',
    fontSize: 13,
    marginTop: 6,
    fontWeight: '500',
  },
  successText: {
    color: '#6BA387',
    fontSize: 13,
    marginTop: 6,
    fontWeight: '500',
  },
  helperText: {
    color: '#A5A3B8',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 16,
    fontWeight: '500',
  },
  passwordStrengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  strengthBarContainer: {
    flex: 1,
    height: 4,
    backgroundColor: '#E8E5F3',
    borderRadius: 2,
    marginRight: 10,
  },
  strengthBar: {
    height: '100%',
    borderRadius: 2,
    width: '100%',
  },
  strengthText: {
    fontSize: 13,
    fontWeight: '600',
  },
  registerButton: {
    backgroundColor: '#8B7EC8',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#8B7EC8',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  registerButtonDisabled: {
    backgroundColor: '#C8C5D8',
    shadowOpacity: 0,
    elevation: 0,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 28,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E8E5F3',
  },
  dividerText: {
    color: '#A5A3B8',
    paddingHorizontal: 18,
    fontSize: 15,
    fontWeight: '500',
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  loginLinkText: {
    fontSize: 15,
    color: '#7D7A8C',
    textAlign: 'center',
    fontWeight: '500',
  },
  loginLinkBold: {
    color: '#8B7EC8',
    fontWeight: '700',
  },
  securityContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#8B7EC8',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F5F3FF',
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  securityIcon: {
    fontSize: 17,
    marginRight: 14,
  },
  securityText: {
    fontSize: 14,
    color: '#7D7A8C',
    flex: 1,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});

export default RegisterScreen;