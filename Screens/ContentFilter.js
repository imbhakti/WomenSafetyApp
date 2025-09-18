import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  SafeAreaView,
  FlatList,
  Switch,
  Dimensions,
  BackHandler,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
const { width } = Dimensions.get('window');

const ContentFilter = ({ visible, onClose, navigation }) => {
  // Content Filter State
  const [contentFilterEnabled, setContentFilterEnabled] = useState(false);
  const [blockedSitesCount, setBlockedSitesCount] = useState(0);
  const [blockedCategories, setBlockedCategories] = useState([
    { id: 1, name: 'Adult Content', enabled: true, blocked: 247 },
    { id: 2, name: 'Violence', enabled: true, blocked: 89 },
    { id: 3, name: 'Hate Speech', enabled: true, blocked: 34 },
    { id: 4, name: 'Gambling', enabled: false, blocked: 12 },
    { id: 5, name: 'Dating Sites', enabled: false, blocked: 56 },
  ]);
  const [blockedSitesHistory, setBlockedSitesHistory] = useState([]);
  const [filterStrength, setFilterStrength] = useState('High'); // High, Medium, Low

  useEffect(() => {
    if (visible) {
      loadContentFilterSettings();
    }
  }, [visible]);

  useEffect(() => {
    if (contentFilterEnabled) {
      generateBlockedSitesHistory();
    }
  }, [contentFilterEnabled]);

  // Handle Android back button
  useEffect(() => {
    if (visible) {
      const backAction = () => {
        handleClose();
        return true; // Prevent default behavior
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }
  }, [visible]);

  // Load settings from AsyncStorage
  const loadContentFilterSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('contentFilterSettings');
      if (settings) {
        const parsedSettings = JSON.parse(settings);
        setContentFilterEnabled(parsedSettings.enabled || false);
        setBlockedCategories(parsedSettings.categories || blockedCategories);
        setFilterStrength(parsedSettings.strength || 'High');
        calculateBlockedSites(parsedSettings.categories || blockedCategories);
      }
    } catch (error) {
      console.log('Error loading content filter settings:', error);
    }
  };

  // Save settings to AsyncStorage
  const saveContentFilterSettings = async (enabled, categories, strength) => {
    try {
      const settings = {
        enabled,
        categories,
        strength,
        lastUpdated: new Date().toISOString(),
      };
      await AsyncStorage.setItem(
        'contentFilterSettings',
        JSON.stringify(settings),
      );
    } catch (error) {
      console.log('Error saving content filter settings:', error);
    }
  };

  // Calculate total blocked sites
  const calculateBlockedSites = categories => {
    const total = categories
      .filter(cat => cat.enabled)
      .reduce((sum, cat) => sum + cat.blocked, 0);
    setBlockedSitesCount(total);
  };

  // Handle close button press with proper navigation
  const handleClose = () => {
    if (onClose && typeof onClose === 'function') {
      onClose();
    } else if (navigation && navigation.goBack) {
      navigation.goBack();
    }
  };

  // Toggle main content filter
  const toggleContentFilter = async () => {
    const newState = !contentFilterEnabled;
    setContentFilterEnabled(newState);

    if (newState) {
      // Show comprehensive protection alert
      Alert.alert(
        'Content Filter Activated',
        'Protection is now active across all browsers and apps:\n\n• Pornographic websites blocked\n• Adult videos filtered\n• Inappropriate social media content hidden\n• Safe search enforced\n• Real-time monitoring enabled\n\nYour browsing is now protected!',
        [
          {
            text: 'Configure Settings',
            onPress: () => {},
          },
          {
            text: 'OK',
            style: 'default',
          },
        ],
      );

      // Simulate initial blocking
      setTimeout(() => {
        generateBlockedSitesHistory();
        calculateBlockedSites(blockedCategories);
      }, 1000);
    } else {
      Alert.alert(
        'Content Filter Disabled',
        'Content filtering has been turned off. Adult content will no longer be blocked.',
        [
          {
            text: 'Turn Back On',
            onPress: () => setContentFilterEnabled(true),
            style: 'cancel',
          },
          {
            text: 'Keep Disabled',
            style: 'destructive',
          },
        ],
      );
      setBlockedSitesCount(0);
      setBlockedSitesHistory([]);
    }

    await saveContentFilterSettings(
      newState,
      blockedCategories,
      filterStrength,
    );
  };

  // Toggle category filter
  const toggleCategoryFilter = async categoryId => {
    const updatedCategories = blockedCategories.map(cat =>
      cat.id === categoryId ? { ...cat, enabled: !cat.enabled } : cat,
    );
    setBlockedCategories(updatedCategories);
    calculateBlockedSites(updatedCategories);
    await saveContentFilterSettings(
      contentFilterEnabled,
      updatedCategories,
      filterStrength,
    );
  };

  // Change filter strength
  const changeFilterStrength = async strength => {
    setFilterStrength(strength);
    await saveContentFilterSettings(
      contentFilterEnabled,
      blockedCategories,
      strength,
    );

    Alert.alert(
      `Filter Strength: ${strength}`,
      getFilterStrengthDescription(strength),
      [{ text: 'OK' }],
    );
  };

  const getFilterStrengthDescription = strength => {
    switch (strength) {
      case 'High':
        return 'Maximum protection. Blocks all adult content, violence, and questionable material.';
      case 'Medium':
        return 'Balanced protection. Blocks explicit content while allowing some mature themes.';
      case 'Low':
        return 'Basic protection. Only blocks extremely explicit content.';
      default:
        return '';
    }
  };

  // Generate blocked sites history for demo
  const generateBlockedSitesHistory = () => {
    const sampleBlockedSites = [
      {
        site: 'adult-site.com',
        category: 'Adult Content',
        time: new Date(),
        severity: 'High',
      },
      {
        site: 'explicit-videos.net',
        category: 'Adult Content',
        time: new Date(Date.now() - 300000),
        severity: 'High',
      },
      {
        site: 'violence-content.org',
        category: 'Violence',
        time: new Date(Date.now() - 600000),
        severity: 'Medium',
      },
      {
        site: 'inappropriate-ads.com',
        category: 'Adult Content',
        time: new Date(Date.now() - 900000),
        severity: 'Medium',
      },
      {
        site: 'dating-adult.net',
        category: 'Adult Content',
        time: new Date(Date.now() - 1200000),
        severity: 'High',
      },
    ];

    setBlockedSitesHistory(sampleBlockedSites);
  };

  // Clear browsing data and reset filters
  const clearFilterData = () => {
    Alert.alert(
      'Clear Filter Data',
      'This will clear all blocked sites history and reset statistics. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setBlockedSitesHistory([]);
            setBlockedSitesCount(0);
            Alert.alert(
              'Data Cleared',
              'Filter history and statistics have been reset.',
            );
          },
        },
      ],
    );
  };

  // Export filter report
  const exportFilterReport = () => {
    const report = {
      enabled: contentFilterEnabled,
      totalBlocked: blockedSitesCount,
      categories: blockedCategories.filter(cat => cat.enabled),
      strength: filterStrength,
      lastActivity: blockedSitesHistory.slice(0, 5),
      generatedAt: new Date().toISOString(),
    };

    Alert.alert(
      'Filter Report Generated',
      `Total Sites Blocked: ${blockedSitesCount}\nActive Categories: ${
        blockedCategories.filter(cat => cat.enabled).length
      }\nFilter Strength: ${filterStrength}`,
      [
        {
          text: 'Share Report',
          onPress: () =>
            console.log('Report:', JSON.stringify(report, null, 2)),
        },
        { text: 'OK' },
      ],
    );
  };

  const renderCategoryItem = ({ item }) => (
    <View style={styles.categoryItem}>
      <View style={styles.categoryInfo}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryBlocked}>
          {item.enabled ? `${item.blocked} sites blocked` : 'Not active'}
        </Text>
      </View>
      <Switch
        value={item.enabled}
        onValueChange={() => toggleCategoryFilter(item.id)}
        trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
        thumbColor={item.enabled ? '#FFFFFF' : '#F4F3F4'}
      />
    </View>
  );

  const renderBlockedSiteItem = ({ item }) => (
    <View
      style={[
        styles.blockedSiteItem,
        item.severity === 'High' && styles.highSeverity,
        item.severity === 'Medium' && styles.mediumSeverity,
      ]}
    >
      <View style={styles.siteInfo}>
        <Text style={styles.siteName}>{item.site}</Text>
        <Text style={styles.siteCategory}>{item.category}</Text>
      </View>
      <View style={styles.siteDetails}>
        <Text style={styles.siteTime}>{item.time.toLocaleTimeString()}</Text>
        <Text
          style={[
            styles.siteSeverity,
            item.severity === 'High' && styles.highSeverityText,
            item.severity === 'Medium' && styles.mediumSeverityText,
          ]}
        >
          {item.severity}
        </Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Updated Header Design */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleClose}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Content Filter</Text>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Main Toggle */}
          <View style={styles.mainToggleCard}>
            <View style={styles.mainToggleContent}>
              <View style={styles.toggleInfo}>
                <Text style={styles.mainTitle}>Content Protection</Text>
                <Text style={styles.mainDescription}>
                  {contentFilterEnabled
                    ? `Active - ${blockedSitesCount} sites blocked today`
                    : 'Tap to enable comprehensive content filtering'}
                </Text>
              </View>
              <Switch
                value={contentFilterEnabled}
                onValueChange={toggleContentFilter}
                trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
                thumbColor={contentFilterEnabled ? '#FFFFFF' : '#F4F3F4'}
                style={styles.mainSwitch}
                accessibilityLabel={`Content filter ${
                  contentFilterEnabled ? 'enabled' : 'disabled'
                }`}
                accessibilityRole="switch"
              />
            </View>
          </View>

          {contentFilterEnabled && (
            <>
              {/* Statistics */}
              <View style={styles.statsCard}>
                <Text style={styles.statsTitle}>Protection Statistics</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{blockedSitesCount}</Text>
                    <Text style={styles.statLabel}>Sites Blocked Today</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {blockedCategories.filter(cat => cat.enabled).length}
                    </Text>
                    <Text style={styles.statLabel}>Active Filters</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{filterStrength}</Text>
                    <Text style={styles.statLabel}>Filter Strength</Text>
                  </View>
                </View>
              </View>

              {/* Filter Strength */}
              <View style={styles.strengthCard}>
                <Text style={styles.sectionTitle}>Filter Strength</Text>
                <View style={styles.strengthButtons}>
                  {['High', 'Medium', 'Low'].map(strength => (
                    <TouchableOpacity
                      key={strength}
                      style={[
                        styles.strengthButton,
                        filterStrength === strength &&
                          styles.strengthButtonActive,
                      ]}
                      onPress={() => changeFilterStrength(strength)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.strengthButtonText,
                          filterStrength === strength &&
                            styles.strengthButtonTextActive,
                        ]}
                      >
                        {strength}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.strengthDescription}>
                  {getFilterStrengthDescription(filterStrength)}
                </Text>
              </View>

              {/* Categories */}
              <View style={styles.categoriesCard}>
                <Text style={styles.sectionTitle}>Filter Categories</Text>
                <FlatList
                  data={blockedCategories}
                  renderItem={renderCategoryItem}
                  keyExtractor={item => item.id.toString()}
                  scrollEnabled={false}
                />
              </View>

              {/* Recent Blocked Sites */}
              {blockedSitesHistory.length > 0 && (
                <View style={styles.historyCard}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.sectionTitle}>Recently Blocked</Text>
                    <TouchableOpacity
                      onPress={clearFilterData}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.clearButton}>Clear</Text>
                    </TouchableOpacity>
                  </View>
                  <FlatList
                    data={blockedSitesHistory.slice(0, 5)}
                    renderItem={renderBlockedSiteItem}
                    keyExtractor={item => `${item.site}-${item.time.getTime()}`}
                    scrollEnabled={false}
                  />
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={exportFilterReport}
                  activeOpacity={0.8}
                  accessibilityLabel="View content filter report"
                  accessibilityRole="button"
                >
                  <Text style={styles.actionButtonText}>View Report</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.secondaryButton]}
                  onPress={clearFilterData}
                  activeOpacity={0.8}
                  accessibilityLabel="Clear content filter data"
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.actionButtonText,
                      styles.secondaryButtonText,
                    ]}
                  >
                    Clear Data
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* How it Works */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>How Content Filter Works</Text>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🌐</Text>
              <Text style={styles.infoText}>
                Monitors all browser activity in real-time
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🚫</Text>
              <Text style={styles.infoText}>
                Blocks access to inappropriate websites
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🔍</Text>
              <Text style={styles.infoText}>
                Filters search results for safety
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>📱</Text>
              <Text style={styles.infoText}>
                Works across all apps and social media
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#6A1B9A',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 18,
    color: '#6A1B9A',
    fontWeight: '600',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  mainToggleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mainToggleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 16,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 6,
  },
  mainDescription: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
  mainSwitch: {
    transform: [{ scaleX: 1.2 }, { scaleY: 1.2 }],
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#6A1B9A',
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 16,
  },
  strengthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 12,
  },
  strengthButtons: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  strengthButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  strengthButtonActive: {
    backgroundColor: '#6A1B9A',
    borderColor: '#6A1B9A',
  },
  strengthButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
  },
  strengthButtonTextActive: {
    color: '#FFFFFF',
  },
  strengthDescription: {
    fontSize: 13,
    color: '#757575',
    lineHeight: 18,
    textAlign: 'center',
  },
  categoriesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 4,
  },
  categoryBlocked: {
    fontSize: 12,
    color: '#757575',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  clearButton: {
    fontSize: 14,
    color: '#6A1B9A',
    fontWeight: '600',
  },
  blockedSiteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
  },
  highSeverity: {
    borderLeftColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  mediumSeverity: {
    borderLeftColor: '#FF9800',
    backgroundColor: '#FFF3E0',
  },
  siteInfo: {
    flex: 1,
  },
  siteName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 4,
  },
  siteCategory: {
    fontSize: 12,
    color: '#757575',
  },
  siteDetails: {
    alignItems: 'flex-end',
  },
  siteTime: {
    fontSize: 11,
    color: '#757575',
    marginBottom: 4,
  },
  siteSeverity: {
    fontSize: 11,
    fontWeight: '600',
    color: '#757575',
  },
  highSeverityText: {
    color: '#F44336',
  },
  mediumSeverityText: {
    color: '#FF9800',
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#6A1B9A',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#757575',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 16,
    marginRight: 12,
    width: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#757575',
    flex: 1,
    lineHeight: 20,
  },
});

export default ContentFilter;