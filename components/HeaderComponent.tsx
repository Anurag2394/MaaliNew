import React, { useState, useRef, useEffect } from 'react';
import { Image, StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Pressable, ActivityIndicator, ColorValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // For search and profile icons
import AntDesign from '@expo/vector-icons/AntDesign';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GetLocation from '@/components/GetLocation';
import config from '@/config';
import { getSupplierData } from '@/utiles/auth';
import { useThemeColor } from '@/hooks/useThemeColor';

interface HeaderComponentProps {
  cartItemCount: number;
}

const HeaderComponent: React.FC<HeaderComponentProps> = ({ cartItemCount }) => {
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [supplierData, setSupplierDataState] = useState(null);
  const [cartCount, setCartCount] = useState(0); // Track cart count
  const debounceTimeout = useRef(null); // Reference for debouncing
  const router = useRouter();

  // Ref to store the previous cartCount value
  const prevCartCountRef = useRef();

  const backgroundColor = useThemeColor({}, 'background') as ColorValue;
  const textColor = useThemeColor({}, 'text') as ColorValue;
  const primaryColor = useThemeColor({}, 'primary') as ColorValue;
  const cardColor = useThemeColor({}, 'card') as ColorValue;
  const borderColor = useThemeColor({}, 'border') as ColorValue;
  const gray500 = useThemeColor({}, 'gray.500') as ColorValue;
  const gray600 = useThemeColor({}, 'gray.600') as ColorValue;

  useEffect(() => {
    // Fetch supplier data when the component is mounted
    const fetchSupplierData = async () => {
      const data = await getSupplierData();
      setSupplierDataState(data);
    };

    // Fetch cart count from AsyncStorage when the component is mounted
    const fetchCartCount = async () => {
      const storedCartItemCount = await AsyncStorage.getItem('cartItemCount');
      if (storedCartItemCount) {
        setCartCount(JSON.parse(storedCartItemCount)); // Set the cart count from AsyncStorage
      }
    };

    fetchSupplierData();
    fetchCartCount();
  }, []);

  // Add an effect to listen for changes in the cart count stored in AsyncStorage
  useEffect(() => {
    const updateCartCount = async () => {
      const storedCartItemCount = await AsyncStorage.getItem('cartItemCount');
      if (storedCartItemCount) {
        setCartCount(JSON.parse(storedCartItemCount)); // Update cart count state
      }
    };

    // Listen for changes in cart count and update
    const intervalId = setInterval(() => {
      updateCartCount();
    }, 1000); // Update every 1 second (or use other interval as needed)

    return () => {
      clearInterval(intervalId); // Cleanup the interval when the component is unmounted
    };
  }, []); // This effect will run once when the component is mounted

  const fetchProducts = async (query) => {
    if (!query) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${config.SEARCH_URL}/searchProducts/getMatchingProducts?word=${query}`);
      const data = await response.json();
      setSearchResults(data.results);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      fetchProducts(text);
    }, 1000);
  };

  const toggleSearchMode = () => {
    setIsSearchMode(!isSearchMode);
    if (isSearchMode) {
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleProductClick = (productId, category, subCategory) => {
    setSearchQuery('');
    setIsSearchMode(!isSearchMode);
    setSearchResults([]);
    router.push(`/productDetail/${productId}/${category}/${subCategory}`);
  };

  const styles = StyleSheet.create({
    container: {
      padding: 16,
      backgroundColor,
      borderBottomWidth: 1,
      borderBottomColor: borderColor,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logo: {
      width: 40,
      height: 40,
      borderRadius: 8,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: textColor,
      marginLeft: 12,
    },
    searchContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: cardColor,
      borderRadius: 12,
      paddingHorizontal: 12,
      marginHorizontal: 12,
      height: 40,
      borderWidth: 1,
      borderColor: borderColor,
    },
    searchInput: {
      flex: 1,
      height: 40,
      fontSize: 16,
      color: textColor,
    },
    iconButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: cardColor,
      marginLeft: 8,
    },
    cartContainer: {
      position: 'relative',
    },
    cartBadge: {
      position: 'absolute',
      top: -5,
      right: -5,
      backgroundColor: primaryColor,
      width: 20,
      height: 20,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cartBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: 'bold',
    },
    searchResults: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor,
      borderRadius: 12,
      marginTop: 8,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      zIndex: 1000,
    },
    resultItem: {
      flexDirection: 'row',
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: borderColor,
    },
    resultImage: {
      width: 50,
      height: 50,
      borderRadius: 8,
    },
    resultInfo: {
      flex: 1,
      marginLeft: 12,
      justifyContent: 'center',
    },
    resultText: {
      fontSize: 16,
      color: textColor,
      marginBottom: 4,
    },
    resultCategory: {
      fontSize: 14,
      color: gray600,
    },
    loadingContainer: {
      padding: 20,
      alignItems: 'center',
    },
    noResultsContainer: {
      padding: 40,
      alignItems: 'center',
    },
    noResultsText: {
      fontSize: 18,
      color: textColor,
      marginTop: 16,
      fontWeight: '600',
    },
    noResultsSubtext: {
      fontSize: 14,
      color: gray600,
      marginTop: 8,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        <TouchableOpacity 
          style={styles.logoContainer}
          onPress={() => router.push('/')}
        >
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>Maali</Text>
        </TouchableOpacity>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={gray500} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={gray500}
            value={searchQuery}
            onChangeText={handleSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close" size={20} color={gray500} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
          style={styles.cartContainer}
          onPress={() => router.push('/Checkout' as any)}
        >
          <Ionicons name="cart-outline" size={24} color={textColor} />
          {cartItemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {isSearchMode && (
        <ScrollView 
          style={styles.searchResults}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2ecc71" />
            </View>
          ) : searchResults.length > 0 ? (
            searchResults.map((item) => (
              <Pressable
                key={item.product_id.toString()}
                style={styles.resultItem}
                onPress={() => handleProductClick(item.product_id, item.category, item.subCategory)}
              >
                <Image
                  source={{
                    uri: (JSON.parse(item.imageUrl)[0]).toString().replace('dl=0', 'raw=1'),
                  }}
                  style={styles.resultImage}
                  resizeMode="cover"
                />
                <View style={styles.resultInfo}>
                  <Text style={styles.resultText} numberOfLines={2}>{item.product_name}</Text>
                  <Text style={styles.resultCategory}>{item.category}</Text>
                </View>
              </Pressable>
            ))
          ) : (
            <View style={styles.noResultsContainer}>
              <Ionicons name="search-outline" size={48} color="#ccc" />
              <Text style={styles.noResultsText}>No results found</Text>
              <Text style={styles.noResultsSubtext}>Try different keywords</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default HeaderComponent;
