import React, { useEffect, useState, useCallback, useMemo, memo } from 'react';
import { View, FlatList, Image, Text, StyleSheet, TouchableOpacity, Modal, Animated, TouchableWithoutFeedback } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getSupplierData } from '@/utiles/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Rating } from 'react-native-ratings'; // Import Rating component
import config from '@/config';

type Product = {
  _id: { $oid: string };
  productId: string;
  productName: string;
  category: string;
  subCatagery: string;
  description: string;
  price: Record<string, number>;
  currency: string;
  quantity: Record<string, number>;
  images: string[]; // Array of image URLs
  ratings: { averageRating: number; numberOfReviews: number }; // Ratings object
  tags: string[];
  quantity_map: Record<string, number>;
  dateAdded: string;
  careInstructions: { watering: string; light: string; fertilizing: string };
};

type CartItem = {
  quantity: number;
  price: number;
  discount: number;
};

// Memoized Product Card Component
const ProductCard = memo(({ item, onPress }: { item: Product; onPress: () => void }) => {
  const imageSource = useMemo(() => ({ uri: item.images[0] }), [item.images]);
  
  return (
    <TouchableOpacity 
      style={styles.productCard} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image source={imageSource} style={styles.productImage} />
        {item.quantity.Regular === 0 && (
          <View style={styles.soldOutOverlay}>
            <Text style={styles.soldOutText}>Sold Out</Text>
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.productName}</Text>
        <View style={styles.priceRatingContainer}>
          <Text style={styles.productPrice}>${item.price.Regular}</Text>
          <View style={styles.ratingContainer}>
            <Rating
              type="star"
              ratingCount={5}
              imageSize={16}
              readonly
              startingValue={item.ratings.averageRating}
              style={styles.rating}
            />
            <Text style={styles.reviewCount}>({item.ratings.numberOfReviews})</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const ProductList = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [quantity, setQuantity] = useState(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [modalSlideAnim] = useState(new Animated.Value(0)); // For modal sliding animation
  const [fadeOutAnimation] = useState(new Animated.Value(1)); // For fade out of the "Go to Cart" button
  const [soldOutMessage, setSoldOutMessage] = useState(''); // To display sold out message
  const [insufficientStock, setInsufficientStock] = useState(false)
  const [overlayLoader, setOverlayLoader] = useState(false); // State to manage loader visibility

  const { product } = useLocalSearchParams();
  const router = useRouter();

  const queryTags = product || 'plants/cacti';

  // Memoized fetch products function
  const fetchProducts = useCallback(async () => {
    try {
      const suppliers = await getSupplierData();
      const ids = suppliers.map(s => s.supplier_id);
      const productRequestPayload = { tags: [queryTags], supplier_id: ids };

      const response = await fetch(`${config.BASE_URL}/productCatalog/getProductsByTags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productRequestPayload),
      });

      const data = await response.json();
      if (typeof data.results === 'string') {
        const parsedProducts = JSON.parse(data.results);
        setProducts(parsedProducts);
      }
    } catch (error) {
      setProducts([]);  // Reset product list on error
      console.error('Failed to fetch products:', error);
    }
  }, [queryTags]);

  // Memoized modify cart function
  const modifyCart = useCallback(async (product: Product, size: string, action: 'increment' | 'decrement') => {
    const currentQuantity = quantity;
    const availableStock = product.quantity[size] || 0;
    let newQuantity = currentQuantity;

    if (action === 'increment' && newQuantity < availableStock) {
      newQuantity += 1;
    } else if (action === 'decrement' && currentQuantity > 1) {
      newQuantity -= 1;
      if (newQuantity < availableStock) {
        setInsufficientStock(false);
      }
    } else {
      setInsufficientStock(true);
      return;
    }

    const selectedSize = selectedSizes[product.productId] || 'Regular';
    const selectedPrice = product.price[selectedSize];

    setCart(prevCart => ({
      ...prevCart,
      [product.productId]: {
        quantity: newQuantity,
        price: selectedPrice,
        discount: 0,
      },
    }));

    setQuantity(newQuantity);
  }, [cart, selectedSizes, quantity]);

  // Memoized fetch cart item count
  const fetchCartItemCount = useCallback(async (phoneNumber: string) => {
    try {
      const response = await fetch('http://192.168.29.14:8002/cart/getCartItemCount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to fetch cart item count');
      }
  
      const data = await response.json();
      const cartItemCount = data.results || 0;
  
      // Store the cart item count in AsyncStorage
      await AsyncStorage.setItem('cartItemCount', JSON.stringify(cartItemCount));
  
      return cartItemCount;
    } catch (error) {
      console.error('Error fetching cart item count:', error);
      return 0;  // Return 0 in case of an error
    }
  }, []);

  // Memoized handle add to cart
  const handleAddToCart = useCallback(async (product: Product) => {
    setOverlayLoader(true)
    const size = selectedSizes[product.productId] || 'Regular';
    const selectedPrice = product.price[size];
    const selectedDiscount = 0; // Set discount if needed
  
    const currentQuantity = cart[product.productId]?.quantity || 1;
    const availableStock = product.quantity[size] || 0; // Get the stock for the selected size
  
    if (currentQuantity > availableStock) {
      // If trying to add more than available stock, show "sold out"
      setInsufficientStock(true);
      setOverlayLoader(false);
      return; // Stop adding to cart
    }
  
    const suppliers = await getSupplierData();
  
    const payload = {
      phone_number: 7417422095,  // Make sure to fetch this from user session or state
      product_id: product.productId,
      quantity: currentQuantity,
      price: selectedPrice,
      discount: selectedDiscount,
      quantityMap: product.quantity_map,
      supplierData: suppliers,
      size: size
    };
  
    try {
      const response = await fetch('http://192.168.29.14:8002/cart/addItemToCart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
  
      const data = await response.json();
  
      if (data.status === 200) {
        await fetchCartItemCount('7417422095');
        setOverlayLoader(false)
        // Fetch products again to reload the product list
        await fetchProducts();  // This is the updated line
  
        // Add the item to the cart state
        setCart((prevCart) => ({
          ...prevCart,
          [product.productId]: {
            quantity: currentQuantity,
            price: selectedPrice,
            discount: selectedDiscount,
          },
        }));
  
        // Trigger modal closing animation
        Animated.timing(modalSlideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
  
        // Wait for the animation to finish before hiding the modal
        setTimeout(() => {
          setIsModalVisible(false);
        }, 300);
      } else {
        console.error('Error adding item to cart:', data.message || 'Unknown error');
      }
    } catch (error) {
      console.error('Error during API call:', error);
    } finally {
      setOverlayLoader(false);
    }
  }, [selectedSizes, cart, fetchCartItemCount, fetchProducts]);

  const openModal = (product: Product) => {
    setCurrentProduct(product);
    const sizes = Object.keys(product.price);
    setIsModalVisible(true);
    setQuantity(1);
    setSelectedSizes((prev) => ({ ...prev, [product.productId]: sizes[0] }));
    modalSlideAnim.setValue(0); 
    Animated.timing(modalSlideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(modalSlideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      setIsModalVisible(false);
    }, 300);
  };

  // Memoized render product
  const renderProduct = useCallback(({ item }: { item: Product }) => {
    const navigateToProductDetail = () => {
      router.push(`/productDetail/${item.productId}/${item.category}/${item.subCatagery}`);
    };

    return (
      <ProductCard
        item={item}
        onPress={navigateToProductDetail}
      />
    );
  }, [router]);

  // Memoized key extractor
  const keyExtractor = useCallback((item: Product) => item.productId, []);

  // Effects
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />

      {isModalVisible && currentProduct && (
        <Modal visible={isModalVisible} onRequestClose={closeModal} transparent={true} animationType="fade">
              {/* Overlay Loader */}
              {overlayLoader && (
              <View style={styles.overlay}>
                <Text style={styles.loaderText}>Updating...</Text>
              </View>
            )}
          <TouchableWithoutFeedback onPress={closeModal}>
            <Animated.View style={[styles.modalContainer, { opacity: fadeOutAnimation }]}>
              <Animated.View
                style={[
                  styles.modalContent,
                  {
                    transform: [
                      {
                        translateY: modalSlideAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [500, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.modalTitle}>{currentProduct.productName}</Text>

                <View style={styles.sizeContainer}>
                  {Object.keys(currentProduct.price).map((size) => (
                    
                    <TouchableOpacity
                      key={size}
                      style={[
                        styles.sizeButton,
                        selectedSizes[currentProduct.productId] === size && styles.selectedSizeButton,
                      ]}
                      onPress={() => {
                        setSelectedSizes((prev) => ({ ...prev, [currentProduct.productId]: size }));
                        setQuantity(1);
                        if(currentProduct.quantity[size] === 0) {
                          setSoldOutMessage('Sold Out')
                        } else {
                        setSoldOutMessage('false');
                        }
                      }}
                    >
                      
                      <Text style={styles.sizeButtonText}>{size}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.price}>
                  {`${currentProduct.currency} ${currentProduct.price[selectedSizes[currentProduct.productId] || 'Regular']}`}
                </Text>

                {currentProduct.quantity[selectedSizes[currentProduct.productId]] !== 0 && <View style={styles.quantityContainer}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => modifyCart(currentProduct, selectedSizes[currentProduct.productId], 'decrement')}
                  >
                    <Text style={styles.quantityText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => modifyCart(currentProduct, selectedSizes[currentProduct.productId], 'increment')}
                  >
                    <Text style={styles.quantityText}>+</Text>
                  </TouchableOpacity>
              
                </View>}
                {insufficientStock && <Text style={styles.insufficientStockText}>Insufficient stock. Added available quantity: <Text>{currentProduct.quantity[selectedSizes[currentProduct.productId]]}</Text></Text>}
               <View style={styles.buttonGroup}> 
                {currentProduct.quantity[selectedSizes[currentProduct.productId]] !== 0 ? <TouchableOpacity
                  style={styles.addToCartButton}
                  onPress={() => handleAddToCart(currentProduct)}
                >
                  
                <Text style={styles.addToCartText}>Add to Cart</Text>
                </TouchableOpacity> : <Text style={styles.soldOutText}>Sold Out</Text>}
             


                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeModal}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
                </View>
              </Animated.View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
   
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContainer: {
    padding: 10,
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    margin: 8,
    width: '45%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 150,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  soldOutOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  soldOutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: '#ff4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    height: 40,
  },
  priceRatingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginRight: 4,
  },
  reviewCount: {
    fontSize: 12,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',  // Slightly less opaque background for better visibility
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '100%',  // Reduced width to give a margin on the sides
    shadowColor: '#000',  // Adding shadow to the modal for a floating effect
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 10,
    elevation: 5,  // For Android shadow effect
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  sizeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    justifyContent: 'space-between',  // Space out size options evenly
  },
  sizeButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 10,
    flex: 1,  // Make buttons take equal space
    margin: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f7f7f7',
  },
  selectedSizeButton: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',  // Border color for selected state
  },
  sizeButtonText: {
    fontSize: 16,
    color: '#333',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 10,
    marginBottom: 20,
    color: '#333',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  quantityButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
    marginHorizontal: 10,
  },
  quantityText: {
    fontSize: 18,
    color: '#333',
  },
  soldOutText: {
    color: 'red',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  closeButton: {
    backgroundColor: '#d9534f',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  insufficientStockText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 5
  },  
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  loaderText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  buttonGroup: {
   display: 'flex'
  },
  addToCartButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    textAlign: 'center'
  },
  addToCartText: {
    color: '#fff',
    fontWeight: 'bold',
     textAlign: 'center'
  },
});

export default ProductList;


