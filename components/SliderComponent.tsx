import React, { useEffect, useRef, useState } from 'react';
import { View, FlatList, Image, StyleSheet, Dimensions, Text, ActivityIndicator, Pressable } from 'react-native';
import config from '@/config';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColor } from '@/hooks/useThemeColor';

interface ImageItem {
  id: string;
  uri: string;
}

const { width } = Dimensions.get('window');

// Fetching slider data from API
const getHomePageSliderData = async (): Promise<ImageItem[]> => {
  try {
    const response = await fetch(`${config.BASE_URL}/productCatalog/getHomePageSliderData`);
    const data = await response.json();
    let parsedProducts = [];
    console.log(data, 'data');

    if (typeof data.results === 'string') {
      parsedProducts = JSON.parse(data.results);
      return parsedProducts.map((item: { slideId: string; Images: string }) => ({
        id: item.slideId,
        uri: item.Images,
      }));
    }
  } catch (error) {
    console.error('Error fetching slider data:', error);
    return [];
  }
};

const SliderComponent: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const flatListRef = useRef<FlatList<ImageItem>>(null);

  // Get theme colors
  const primaryColor = useThemeColor({}, 'primary');
  const textColor = useThemeColor({}, 'text');

  // Fetch slider data on component mount
  useEffect(() => {
    const fetchSliderData = async () => {
      const sliderData = await getHomePageSliderData();
      setImages(sliderData);
      setLoading(false);
    };

    fetchSliderData();
  }, []);

  // Auto-slide functionality
  useEffect(() => {
    if (images.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [images]);

  // Scroll to the current index when it changes
  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({ index: currentIndex, animated: true });
    }
  }, [currentIndex]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    flatListRef.current?.scrollToIndex({ index: index, animated: true });
  };

  // Render each image item
  const renderItem = ({ item }: { item: ImageItem }) => {
    // Ensure the image URI is valid before using it
    const imageUri = item.uri ? item.uri.replace('dl=0', 'raw=1') : ''; // Default to empty string if invalid

    return (
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <View style={styles.placeholderContainer}>
            <Ionicons name="image-outline" size={48} color="#CCCCCC" />
            <Text style={[styles.placeholderText, { color: textColor }]}>No image available</Text>
          </View>
        )}
      </View>
    );
  };

  // Show loading spinner while data is being fetched
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={primaryColor} />
        <Text style={[styles.loadingText, { color: textColor }]}>Loading slider...</Text>
      </View>
    );
  }

  // If no images are available
  if (images.length === 0) {
    return (
      <View style={styles.container}>
        <Ionicons name="images-outline" size={48} color="#CCCCCC" />
        <Text style={[styles.noImagesText, { color: textColor }]}>No images available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={images}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
      />
      <View style={styles.paginationContainer}>
        {images.map((_, index) => (
          <Pressable
            key={index}
            style={[
              styles.paginationDot,
              { backgroundColor: index === currentIndex ? primaryColor : 'rgba(255,255,255,0.5)' }
            ]}
            onPress={() => goToSlide(index)}
          />
        ))}
      </View>
      
      {/* Navigation Arrows */}
      <Pressable 
        style={[styles.navArrow, styles.leftArrow]} 
        onPress={() => goToSlide((currentIndex - 1 + images.length) % images.length)}
      >
        <Ionicons name="chevron-back" size={24} color="white" />
      </Pressable>
      
      <Pressable 
        style={[styles.navArrow, styles.rightArrow]} 
        onPress={() => goToSlide((currentIndex + 1) % images.length)}
      >
        <Ionicons name="chevron-forward" size={24} color="white" />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 320,
    position: 'relative',
    backgroundColor: 'white', // Ensure a white background
  },
  flatList: {
    flex: 1,
  },
  imageContainer: {
    width: width - 40,
    height: 320,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '500',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    padding: 28,
  },
  overlayContent: {
    alignItems: 'flex-start',
  },
  overlayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  overlayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  overlayBadgeText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  overlayBottom: {
    width: '100%',
  },
  overlayTitle: {
    color: 'white',
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 10,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  overlaySubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 17,
    fontWeight: '500',
    marginBottom: 20,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  overlayFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  shopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    gap: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  shopButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  paginationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  navArrow: {
    position: 'absolute',
    top: '50%',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -22,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  leftArrow: {
    left: 18,
  },
  rightArrow: {
    right: 18,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '500',
  },
  noImagesText: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '500',
  },
});
export default SliderComponent;

