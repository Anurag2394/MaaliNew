import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, ScrollView, View, Pressable, ActivityIndicator } from 'react-native';
import config from '@/config';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColor } from '@/hooks/useThemeColor';

interface Category {
  imageUrl: string;
  title: string;
}

const CircleText: React.FC = () => {
  const [categories, setCategories] = useState<Array<Category>>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Get theme colors
  const textColor = useThemeColor({}, 'text');
  const cardColor = useThemeColor({}, 'card');
  const primaryColor = useThemeColor({}, 'primary');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${config.BASE_URL}/productCatalog/getHomePageScrollerData`);
        const data = await response.json();
    
        // Ensure results is a valid JSON string before parsing
        if (typeof data.results === 'string') {
          const parsedCategories = JSON.parse(data.results);
          setCategories(parsedCategories);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const navigateToProduct = (productName: string) => {
    router.push({
      pathname: '/Product',
      params: { product: productName },
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={primaryColor} />
        <Text style={[styles.loadingText, { color: textColor }]}>Loading categories...</Text>
      </View>
    );
  }

  if (error || !categories.length) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#FF6B6B" />
        <Text style={[styles.errorText, { color: textColor }]}>
          {error ? 'Failed to load categories' : 'No categories available'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {categories.map((category, index) => (
        <Pressable 
          key={index} 
          style={[styles.categoryCard, { backgroundColor: cardColor }]} 
          onPress={() => navigateToProduct(category.title)}
        >
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: category.imageUrl.replace('dl=0', 'raw=1') }}
              style={styles.categoryImage}
              onError={() => setError(true)}
            />
            <View style={styles.imageOverlay}>
              <View style={styles.overlayContent}>
                <Ionicons name="chevron-forward" size={20} color={primaryColor} />
              </View>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>New</Text>
            </View>
          </View>
          <View style={styles.categoryInfo}>
            <Text style={[styles.categoryTitle, { color: textColor }]} numberOfLines={2}>
              {category.title}
            </Text>
            <View style={styles.categoryMeta}>
              <Ionicons name="leaf-outline" size={14} color={primaryColor} />
              <Text style={[styles.categorySubtitle, { color: textColor }]}>
                Explore products
              </Text>
            </View>
            <View style={styles.categoryStats}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: primaryColor }]}>24</Text>
                <Text style={[styles.statLabel, { color: textColor }]}>Items</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: primaryColor }]}>4.8</Text>
                <Text style={[styles.statLabel, { color: textColor }]}>Rating</Text>
              </View>
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
};

export default CircleText;

const styles = StyleSheet.create({
  loadingContainer: {
    padding: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '500',
  },
  errorContainer: {
    padding: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '500',
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 22,
  },
  categoryCard: {
    width: 170,
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
  },
  imageContainer: {
    position: 'relative',
    height: 150,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayContent: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  categoryBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: '#FF4757',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  categoryBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  categoryInfo: {
    padding: 22,
  },
  categoryTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 14,
    lineHeight: 24,
    letterSpacing: 0.2,
  },
  categoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  categorySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.7,
    letterSpacing: 0.2,
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.6,
    letterSpacing: 0.2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
});
