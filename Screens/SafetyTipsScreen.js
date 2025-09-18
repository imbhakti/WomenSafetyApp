import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const SafetyTipsScreen = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTip, setSelectedTip] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  // Women Safety Tips Data
  const womenSafetyTips = [
    {
      id: '1',
      title: 'Personal Safety Awareness',
      icon: '👁️',
      category: 'General Awareness',
      shortDesc: 'Stay alert and trust your instincts',
      fullContent: {
        overview: 'Personal awareness is your first line of defense. Trust your instincts - if something feels wrong, it probably is.',
        tips: [
          'Always be aware of your surroundings, especially in crowded places',
          'Trust your gut feelings - if someone makes you uncomfortable, remove yourself from the situation',
          'Keep your head up and avoid distractions like phones when walking alone',
          'Make eye contact with people around you - it shows confidence and awareness',
          'Learn to identify potential escape routes wherever you go',
          'If you feel you\'re being followed, go to a public place or call for help'
        ],
        emergencyActions: [
          'If threatened, make noise - scream "Fire!" to get attention',
          'Use your keys as a weapon if necessary',
          'Target vulnerable areas if attacked: eyes, nose, groin, instep'
        ]
      }
    },
    {
      id: '2',
      title: 'Travel Safety',
      icon: '🚗',
      category: 'Transportation',
      shortDesc: 'Safe practices for commuting and traveling',
      fullContent: {
        overview: 'Whether using public transport or ride-sharing, following safety protocols can prevent dangerous situations.',
        tips: [
          'Share your travel details with trusted friends or family',
          'Sit near the driver in buses or close to the exit in trains',
          'Verify ride-sharing vehicles by checking license plates and driver photos',
          'Don\'t share personal information with strangers during travel',
          'Keep emergency contacts easily accessible on your phone',
          'Trust your instincts - if a situation feels unsafe, leave immediately'
        ],
        emergencyActions: [
          'Keep emergency numbers on speed dial',
          'Use location sharing features with trusted contacts',
          'Learn basic self-defense moves for confined spaces'
        ]
      }
    },
    {
      id: '3',
      title: 'Digital Safety',
      icon: '📱',
      category: 'Online Security',
      shortDesc: 'Protecting yourself online and on social media',
      fullContent: {
        overview: 'Digital harassment and online threats are increasingly common. Protecting your digital presence is crucial.',
        tips: [
          'Review privacy settings on all social media platforms regularly',
          'Don\'t share live locations or real-time activities publicly',
          'Be cautious about accepting friend requests from strangers',
          'Don\'t share personal information like home address or phone numbers online',
          'Use strong, unique passwords for all accounts',
          'Be wary of online dating - meet in public places for first dates'
        ],
        emergencyActions: [
          'Document any harassment with screenshots',
          'Block and report threatening users immediately',
          'Contact local authorities for serious online threats'
        ]
      }
    },
    {
      id: '4',
      title: 'Workplace Safety',
      icon: '🏢',
      category: 'Professional Environment',
      shortDesc: 'Staying safe in professional settings',
      fullContent: {
        overview: 'Workplace harassment and unsafe situations require specific strategies and knowledge of your rights.',
        tips: [
          'Know your company\'s harassment policies and reporting procedures',
          'Document any inappropriate behavior with dates and details',
          'Establish boundaries professionally but firmly',
          'Use the buddy system for late work hours',
          'Keep personal and professional social media separate',
          'Trust your instincts about colleagues and situations'
        ],
        emergencyActions: [
          'Report harassment to HR and keep records of the report',
          'Seek support from trusted colleagues or supervisors',
          'Know your legal rights regarding workplace safety'
        ]
      }
    },
    {
      id: '5',
      title: 'Home Security',
      icon: '🏠',
      category: 'Domestic Safety',
      shortDesc: 'Keeping your living space secure',
      fullContent: {
        overview: 'Your home should be your safe haven. Implementing proper security measures protects you and your family.',
        tips: [
          'Install good locks on all doors and windows',
          'Use a peephole or security camera to identify visitors',
          'Don\'t open doors for strangers or unexpected service people',
          'Keep spare keys with trusted neighbors, not under mats or planters',
          'Install motion-sensor lights around your property',
          'Get to know your neighbors - they can be your first line of defense'
        ],
        emergencyActions: [
          'Have a home security system or panic button if possible',
          'Keep emergency contacts list visible near your phone',
          'Plan escape routes from different rooms in your home'
        ]
      }
    },
    {
      id: '6',
      title: 'Night Safety',
      icon: '🌙',
      category: 'After Dark',
      shortDesc: 'Staying safe during evening and night hours',
      fullContent: {
        overview: 'Nighttime presents unique safety challenges. Extra precautions can help you stay safe after dark.',
        tips: [
          'Stick to well-lit, populated areas when walking at night',
          'Let someone know your whereabouts when going out',
          'Carry a flashlight or use your phone\'s flashlight feature',
          'Avoid wearing headphones that block ambient sounds',
          'Park in well-lit areas and have your keys ready',
          'Consider carrying a personal safety alarm'
        ],
        emergencyActions: [
          'If you feel unsafe, go to the nearest open business',
          'Call someone and stay on the phone while walking',
          'Use safety apps that can alert contacts if you don\'t check in'
        ]
      }
    }
  ];

  // Child Safety Tips Data
  const childSafetyTips = [
    {
      id: '7',
      title: 'Stranger Danger Awareness',
      icon: '🚨',
      category: 'Personal Safety',
      shortDesc: 'Teaching children about stranger safety',
      fullContent: {
        overview: 'Children need age-appropriate education about interacting safely with strangers while not becoming overly fearful.',
        tips: [
          'Teach the difference between strangers, acquaintances, and trusted adults',
          'Create a list of "safe adults" children can turn to for help',
          'Explain that it\'s okay to be rude to adults who make them uncomfortable',
          'Practice scenarios like "What would you do if someone offers you candy?"',
          'Teach children never to go anywhere with someone without parent permission',
          'Establish a family code word for emergencies'
        ],
        emergencyActions: [
          'Teach children to yell "This person is not my parent!" if grabbed',
          'Show them how to call emergency services',
          'Practice safe places to go if they feel threatened (stores, schools)'
        ]
      }
    },
    {
      id: '8',
      title: 'School Safety',
      icon: '🎒',
      category: 'Educational Environment',
      shortDesc: 'Keeping children safe at school and during commute',
      fullContent: {
        overview: 'School safety encompasses bullying prevention, safe transportation, and emergency preparedness.',
        tips: [
          'Teach children about bullying - what it is and how to respond',
          'Establish safe routes to and from school',
          'Know your child\'s teachers, friends, and school policies',
          'Teach children to tell a trusted adult about any problems',
          'Practice school emergency procedures at home',
          'Ensure children know their full name, address, and phone number'
        ],
        emergencyActions: [
          'Create a plan for who picks up your child in emergencies',
          'Teach children school emergency procedures',
          'Establish check-in routines for after school'
        ]
      }
    },
    {
      id: '9',
      title: 'Online Safety for Kids',
      icon: '💻',
      category: 'Digital Safety',
      shortDesc: 'Protecting children from online dangers',
      fullContent: {
        overview: 'The internet poses unique risks to children. Teaching digital literacy and safety is essential in today\'s world.',
        tips: [
          'Set up parental controls on all devices and internet connections',
          'Teach children never to share personal information online',
          'Monitor children\'s online activities and friend lists',
          'Explain that people online may not be who they claim to be',
          'Create tech-free zones and times in your home',
          'Teach children to tell you immediately about uncomfortable online interactions'
        ],
        emergencyActions: [
          'Report cyberbullying or inappropriate contact to platforms and authorities',
          'Save evidence of any concerning online interactions',
          'Know how to block and report users on platforms your children use'
        ]
      }
    },
    {
      id: '10',
      title: 'Home Safety for Children',
      icon: '🔐',
      category: 'Domestic Safety',
      shortDesc: 'Child-proofing and home emergency preparedness',
      fullContent: {
        overview: 'Making your home safe for children requires both physical safety measures and emergency preparedness education.',
        tips: [
          'Child-proof cabinets containing dangerous items (cleaners, medicines)',
          'Install safety gates at the top and bottom of stairs',
          'Secure heavy furniture and TVs to walls',
          'Keep small objects that could be choking hazards away from young children',
          'Teach children about fire safety and escape plans',
          'Show children how to answer the phone and door safely'
        ],
        emergencyActions: [
          'Practice fire escape plans regularly',
          'Teach children how to call 911 and what information to provide',
          'Create a family emergency plan with meeting points'
        ]
      }
    },
    {
      id: '11',
      title: 'Public Places Safety',
      icon: '🏪',
      category: 'Community Safety',
      shortDesc: 'Keeping children safe in public spaces',
      fullContent: {
        overview: 'Public spaces can be overwhelming for children. Teaching them safety rules helps prevent them from getting lost or into dangerous situations.',
        tips: [
          'Establish rules about staying close to parents/guardians in crowds',
          'Teach children to identify police officers and other uniformed helpers',
          'Practice what to do if they get separated from you',
          'Make sure children know their full name and your phone number',
          'Use identification wristbands or temporary tattoos with your contact info',
          'Teach children about appropriate vs inappropriate touching'
        ],
        emergencyActions: [
          'If lost, children should stay where they are and call for help',
          'Teach children to approach a mother with children if they need help',
          'Practice reunification plans for different locations you visit'
        ]
      }
    },
    {
      id: '12',
      title: 'Transportation Safety',
      icon: '🚌',
      category: 'Travel Safety',
      shortDesc: 'Safe practices for children during travel',
      fullContent: {
        overview: 'Whether walking, cycling, or using vehicles, children need specific safety education for different modes of transportation.',
        tips: [
          'Teach proper car seat and seatbelt safety',
          'Establish rules for walking near roads and crossing streets',
          'Teach bicycle safety including helmet use and traffic rules',
          'Create safe routes for walking to friends\' houses or activities',
          'Teach school bus safety rules and emergency procedures',
          'Never leave children unattended in vehicles'
        ],
        emergencyActions: [
          'Teach children what to do if approached by someone in a car',
          'Practice safe street crossing and what to do if they fall while biking',
          'Ensure children know alternative routes home if their usual way is blocked'
        ]
      }
    }
  ];

  const categories = [
    {
      id: 'women',
      title: 'Women Safety',
      icon: '👩',
      color: '#E91E63',
      gradient: ['#E91E63', '#AD1457'],
      description: 'Personal safety tips and strategies for women',
      tipCount: womenSafetyTips.length,
      data: womenSafetyTips
    },
    {
      id: 'children',
      title: 'Child Safety',
      icon: '👶',
      color: '#2196F3',
      gradient: ['#2196F3', '#1565C0'],
      description: 'Essential safety guidelines for children and parents',
      tipCount: childSafetyTips.length,
      data: childSafetyTips
    }
  ];

  const openTipDetail = (tip) => {
    setSelectedTip(tip);
    setIsDetailModalVisible(true);
  };

  const closeTipDetail = () => {
    setIsDetailModalVisible(false);
    setSelectedTip(null);
  };

  const goBackToCategories = () => {
    setSelectedCategory(null);
  };

  const goBackToMainScreen = () => {
    navigation.goBack();
  };

  const renderCategoryCard = (category) => (
    <TouchableOpacity
      key={category.id}
      style={[styles.categoryCard, { borderLeftColor: category.color }]}
      onPress={() => setSelectedCategory(category)}
      activeOpacity={0.8}
    >
      <View style={styles.categoryCardContent}>
        <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
          <Text style={styles.categoryIconText}>{category.icon}</Text>
        </View>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryTitle}>{category.title}</Text>
          <Text style={styles.categoryDescription}>{category.description}</Text>
          <Text style={styles.categoryTipCount}>{category.tipCount} Safety Tips</Text>
        </View>
        <View style={styles.categoryArrow}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderTipItem = ({ item }) => (
    <TouchableOpacity
      style={styles.tipCard}
      onPress={() => openTipDetail(item)}
      activeOpacity={0.8}
    >
      <View style={styles.tipCardContent}>
        <View style={styles.tipIcon}>
          <Text style={styles.tipIconText}>{item.icon}</Text>
        </View>
        <View style={styles.tipInfo}>
          <Text style={styles.tipTitle}>{item.title}</Text>
          <Text style={styles.tipCategory}>{item.category}</Text>
          <Text style={styles.tipDescription}>{item.shortDesc}</Text>
        </View>
        <View style={styles.tipArrow}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderTipDetail = () => {
    if (!selectedTip) return null;

    return (
      <Modal
        visible={isDetailModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeTipDetail}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={closeTipDetail}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedTip.title}</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.tipDetailHeader}>
              <Text style={styles.tipDetailIcon}>{selectedTip.icon}</Text>
              <Text style={styles.tipDetailCategory}>{selectedTip.category}</Text>
            </View>

            <Text style={styles.tipDetailOverview}>{selectedTip.fullContent.overview}</Text>

            <Text style={styles.sectionTitle}>Safety Tips</Text>
            {selectedTip.fullContent.tips.map((tip, index) => (
              <View key={index} style={styles.tipListItem}>
                <Text style={styles.tipBullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Emergency Actions</Text>
            {selectedTip.fullContent.emergencyActions.map((action, index) => (
              <View key={index} style={styles.emergencyListItem}>
                <Text style={styles.emergencyBullet}>🚨</Text>
                <Text style={styles.emergencyText}>{action}</Text>
              </View>
            ))}

            <View style={styles.bottomPadding} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  const renderCategoryView = () => (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={goBackToCategories}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedCategory.title}</Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={selectedCategory.data}
        renderItem={renderTipItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.tipsList}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );

  // Main category selection screen
  if (selectedCategory) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
        {renderCategoryView()}
        {renderTipDetail()}
      </>
    );
  }

  // Home screen with categories
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#6A1B9A" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={goBackToMainScreen}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Safety Tips</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroSection}>
            <Text style={styles.heroIcon}>💡</Text>
            <Text style={styles.heroTitle}>Stay Safe, Stay Smart</Text>
            <Text style={styles.heroDescription}>
              Comprehensive safety tips and strategies to protect yourself and your loved ones
            </Text>
          </View>

          <View style={styles.categoriesSection}>
            <Text style={styles.sectionHeader}>Choose Your Safety Category</Text>
            {categories.map(category => renderCategoryCard(category))}
          </View>

          <View style={styles.quickTipsSection}>
            <Text style={styles.sectionHeader}>Quick Safety Reminders</Text>
            <View style={styles.quickTipItem}>
              <Text style={styles.quickTipIcon}>📱</Text>
              <Text style={styles.quickTipText}>Always keep your emergency contacts updated</Text>
            </View>
            <View style={styles.quickTipItem}>
              <Text style={styles.quickTipIcon}>📍</Text>
              <Text style={styles.quickTipText}>Share your location with trusted contacts</Text>
            </View>
            <View style={styles.quickTipItem}>
              <Text style={styles.quickTipIcon}>🚨</Text>
              <Text style={styles.quickTipText}>Trust your instincts - if something feels wrong, it probably is</Text>
            </View>
          </View>

          <View style={styles.bottomPadding} />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#6A1B9A',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  heroIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#424242',
    marginBottom: 12,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  categoriesSection: {
    marginBottom: 40,
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 20,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderLeftWidth: 4,
  },
  categoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryIconText: {
    fontSize: 28,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
    lineHeight: 18,
  },
  categoryTipCount: {
    fontSize: 12,
    color: '#6A1B9A',
    fontWeight: '600',
  },
  categoryArrow: {
    paddingLeft: 12,
  },
  arrowText: {
    fontSize: 18,
    color: '#BDBDBD',
    fontWeight: '600',
  },
  tipsList: {
    padding: 20,
  },
  tipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  tipCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tipIconText: {
    fontSize: 20,
  },
  tipInfo: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 2,
  },
  tipCategory: {
    fontSize: 12,
    color: '#6A1B9A',
    fontWeight: '500',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 18,
  },
  tipArrow: {
    paddingLeft: 8,
  },
  quickTipsSection: {
    marginBottom: 20,
  },
  quickTipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  quickTipIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  quickTipText: {
    fontSize: 14,
    color: '#424242',
    flex: 1,
    lineHeight: 18,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#6A1B9A',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  modalBackButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
  },
  modalBackButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  modalPlaceholder: {
    width: 80,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tipDetailHeader: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  tipDetailIcon: {
    fontSize: 50,
    marginBottom: 12,
  },
  tipDetailCategory: {
    fontSize: 14,
    color: '#6A1B9A',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tipDetailOverview: {
    fontSize: 16,
    color: '#424242',
    lineHeight: 24,
    marginBottom: 32,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#424242',
    marginBottom: 16,
    marginTop: 8,
  },
  tipListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  tipBullet: {
    fontSize: 16,
    color: '#6A1B9A',
    marginRight: 12,
    marginTop: 2,
    fontWeight: 'bold',
  },
  tipText: {
    fontSize: 15,
    color: '#424242',
    lineHeight: 22,
    flex: 1,
  },
  emergencyListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingHorizontal: 8,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
  },
  emergencyBullet: {
    fontSize: 16,
    marginRight: 12,
    marginTop: 2,
  },
  emergencyText: {
    fontSize: 15,
    color: '#E65100',
    lineHeight: 22,
    flex: 1,
    fontWeight: '500',
  },
  bottomPadding: {
    height: 40,
  },
});

export default SafetyTipsScreen;