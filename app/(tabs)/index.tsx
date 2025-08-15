import { StyleSheet, Text, View, SafeAreaView, StatusBar, ScrollView } from 'react-native'
import SliderComponent from '@/components/SliderComponent'
import CircleText from '@/components/CircleText'
import React from 'react'
import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'

type Props = {}

const HomeScreen = (props: Props) => {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const primaryColor = useThemeColor({}, 'primary');
  const cardColor = useThemeColor({}, 'card');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle="dark-content" backgroundColor={backgroundColor} />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Slider Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="star" size={24} color="#FFD700" />
              <Text style={[styles.sectionTitle, { color: textColor }]}>Featured Products</Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: textColor }]}>Discover amazing deals and trending items</Text>
          </View>
          <View style={[styles.sliderContainer, { backgroundColor: cardColor }]}>
            <SliderComponent />
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="grid" size={24} color="#9C27B0" />
              <Text style={[styles.sectionTitle, { color: textColor }]}>Shop by Category</Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: textColor }]}>Browse our curated collections</Text>
          </View>
          <View style={[styles.categoriesContainer, { backgroundColor: cardColor }]}>
            <CircleText />
          </View>
        </View>

        {/* Quick Actions Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="flash" size={24} color="#FF9800" />
              <Text style={[styles.sectionTitle, { color: textColor }]}>Quick Actions</Text>
            </View>
          </View>
          <View style={styles.quickActionsContainer}>
            <View style={[styles.actionCard, { backgroundColor: cardColor }]}>
              <View style={styles.actionIconGradient}>
                <Ionicons name="leaf" size={32} color={primaryColor} />
              </View>
              <Text style={[styles.actionTitle, { color: textColor }]}>Plant Care</Text>
              <Text style={[styles.actionSubtitle, { color: textColor }]}>Get expert tips and advice</Text>
              <View style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Learn More</Text>
              </View>
            </View>

            <View style={[styles.actionCard, { backgroundColor: cardColor }]}>
              <View style={styles.actionIconGradient}>
                <Ionicons name="gift" size={32} color={primaryColor} />
              </View>
              <Text style={[styles.actionTitle, { color: textColor }]}>Gift Cards</Text>
              <Text style={[styles.actionSubtitle, { color: textColor }]}>Perfect for plant lovers</Text>
              <View style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Shop Now</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.section}>
          <View style={[styles.statsContainer, { backgroundColor: cardColor }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: primaryColor }]}>10K+</Text>
              <Text style={[styles.statLabel, { color: textColor }]}>Happy Customers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: primaryColor }]}>500+</Text>
              <Text style={[styles.statLabel, { color: textColor }]}>Products</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: primaryColor }]}>4.9</Text>
              <Text style={[styles.statLabel, { color: textColor }]}>Rating</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 28,
    paddingBottom: 28,
  },
  section: {
    marginTop: 36,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 28,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  sectionSubtitle: {
    fontSize: 17,
    fontWeight: '500',
    opacity: 0.7,
    lineHeight: 24,
    letterSpacing: 0.3,
  },
  sliderContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
  },
  categoriesContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 18,
  },
  actionCard: {
    flex: 1,
    padding: 26,
    borderRadius: 22,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    minHeight: 190,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  actionIconGradient: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  actionTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  actionSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 26,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 32,
    borderRadius: 26,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 10,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.7,
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 52,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  bottomSpacing: {
    height: 120,
  },
})