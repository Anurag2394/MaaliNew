import React, { useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getSupplierData } from '@/utiles/auth';
import { ScrollView, View, Text, TextInput, Alert, TouchableOpacity, StyleSheet, Image, Linking } from 'react-native';
import config from '@/config';
import { Button } from 'react-native-paper';

// Types
type CartItem = {
  product_id: string;
  quantity: number;
  price: number;
  size: string;
  available_quantity: number;
  discount: number;
  supplier_id: string;
  image_url: string;
  cart_id: string;
  category: string;
  sub_category: string;
  product_name: string;
};

type User = {
  name: string;
  email: string;
  address: string;
};

const CheckoutPage = () => {
  // State management
  const [items, setItems] = useState<CartItem[]>([]);
  const [phoneNumber] = useState(7417422095);
  const [user, setUser] = useState<User>({
    name: '',
    email: '',
    address: '',
  });
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [soldOut, setSoldOut] = useState('');
  const [soldOutSize, setSoldOutSize] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [isPaymentMethodsOpen, setIsPaymentMethodsOpen] = useState(false);
  const [insufficientStock, setInsufficientStock] = useState({ itemId: null, size: null });
  const [overlayLoader, setOverlayLoader] = useState(false);
  const router = useRouter();

  // Memoized fetch cart details
  const fetchCartDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${config.CART_URL}/cart/getCartDetails`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) throw new Error('Failed to fetch cart details');
      const data = await response.json();

      if (data.results) {
        const parsedProducts = typeof data.results === 'string' ? JSON.parse(data.results) : data.results;
        if (parsedProducts.length > 0) {
          setItems(parsedProducts);
          await fetchSubtotal();
        } else {
          setItems([]);
          setSubtotal(0);
        }
      }
    } catch (error) {
      console.error('Error fetching cart details:', error);
      Alert.alert('Error', 'Something went wrong while fetching the data.');
    } finally {
      setLoading(false);
    }
  }, [phoneNumber]);

  // Memoized fetch subtotal
  const fetchSubtotal = useCallback(async () => {
    try {
      const response = await fetch(`${config.CART_URL}/cartCalculations/calculateSubtotal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) throw new Error('Failed to fetch subtotal');
      const data = await response.json();
      
      if (data.results) {
        let cardTotal = typeof data.results === 'string' ? data.results : JSON.stringify(data.results);
        cardTotal = cardTotal.replace(/Decimal\(['"]?([0-9\.]+)['"]?\)/g, (match, p1) => p1);
        cardTotal = JSON.parse(cardTotal.replace(/'/g, '"'));
        
        if (cardTotal?.subtotal) {
          setSubtotal(parseFloat(cardTotal.subtotal));
        }
      }
    } catch (error) {
      console.error('Error fetching subtotal:', error);
    }
  }, [phoneNumber]);

  // Memoized clear cart
  const clearCart = useCallback(async () => {
    try {
      setOverlayLoader(true);
      const response = await fetch(`${config.CART_URL}/cart/clearCart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          soft_delete: 1,
        }),
      });

      if (!response.ok) throw new Error('Failed to clear cart');
      const data = await response.json();

      if (data.status === 200) {
        Alert.alert('Success', 'Cart has been cleared.');
        await AsyncStorage.setItem('cartItemCount', JSON.stringify(0));
        setItems([]);
        setSubtotal(0);
      } else {
        Alert.alert('Error', 'Failed to clear the cart.');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      Alert.alert('Error', 'Something went wrong while clearing the cart.');
    } finally {
      setOverlayLoader(false);
    }
  }, [phoneNumber]);

  // Memoized handle update quantity
  const handleUpdateQuantity = useCallback((itemId: string, operation: 'increment' | 'decrement', size: string) => {
    setOverlayLoader(true);
    
    setItems(prevItems => {
      const updatedItems = prevItems.map(item => {
        if (item.product_id === itemId && item.size === size) {
          let updatedQuantity = item.quantity || 0;
  
          if (operation === 'increment' && updatedQuantity < item.available_quantity) {
            updatedQuantity += 1;
          } else if (operation === 'decrement' && updatedQuantity > 1) {
            updatedQuantity -= 1;
          } else if (operation === 'decrement' && updatedQuantity === 1) {
            handleRemoveItem(itemId, size);
            return null;
          }
  
          return { ...item, quantity: updatedQuantity };
        }
        return item;
      }).filter(item => item !== null) as CartItem[];
  
      // Update local subtotal
      const newSubtotal = updatedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      setSubtotal(newSubtotal);
  
      return updatedItems;
    });
  
    // Update cart quantity in backend
    const item = items.find(item => item.product_id === itemId && item.size === size);
    if (item) {
      updateCartQuantity(itemId, item.quantity, size);
    }
  }, [items]);

  // Memoized update cart quantity
  const updateCartQuantity = useCallback(async (itemId: string, newQuantity: number, size: string) => {
    try {
      const suppliers = await getSupplierData();
      const response = await fetch(`${config.CART_URL}/cart/updateItemQuantity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: itemId,
          phone_number: phoneNumber,
          quantity: newQuantity,
          size: size,
          supplierData: suppliers,
        }),
      });

      const data = await response.json();
      if (data.status === 507) {
        setSoldOut(itemId);
        setSoldOutSize(size);
      } else {
        await fetchCartItemCount('7417422095');
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      Alert.alert('Error', 'Failed to update item quantity.');
    } finally {
      setOverlayLoader(false);
    }
  }, [phoneNumber]);

  // Memoized fetch cart item count
  const fetchCartItemCount = useCallback(async (phoneNumber: string) => {
    try {
      const response = await fetch('http://192.168.29.14:8002/cart/getCartItemCount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) throw new Error('Failed to fetch cart item count');
      const data = await response.json();
      const cartItemCount = data.results || 0;
      await AsyncStorage.setItem('cartItemCount', JSON.stringify(cartItemCount));
      return cartItemCount;
    } catch (error) {
      console.error('Error fetching cart item count:', error);
      return 0;
    }
  }, []);

  // Effects
  useEffect(() => {
    fetchCartDetails();
  }, [fetchCartDetails]);

  const handleRemoveItem = (itemId, size) => {
    setOverlayLoader(true); // Show overlay loader when removing item
    fetch(`${config.CART_URL}/cart/removeItemFromCart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: itemId, phone_number: phoneNumber, size: size, soft_delete: 1 }),
    })
      .then(response => response.json())
      .then(data => {
        setOverlayLoader(false); // Hide overlay loader after removal is done
        if (data.status === 200) {
          fetchCartDetails();
          Alert.alert('Success', 'Item removed from cart.');
        } else {
          Alert.alert('Error', 'There was an issue removing the item.');
        }
      })
      .catch(error => {
        setOverlayLoader(false); // Hide overlay loader if an error occurs
        console.error('Error removing item:', error);
        Alert.alert('Error', 'Failed to remove the item.');
      });
  };

  const handlePaymentMethodSelect = (method) => {
    setSelectedPaymentMethod(method);
    Alert.alert('Payment Method Selected', `You have selected ${method}`);
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Error', 'Your cart is empty. Please add items to your cart before placing an order.');
      return;
    }
  
    // Constructing the items array for the API request
    const orderItems = items.map(item => ({
      product_id: item.product_id,
      size: item.size,
      price: item.price,
      discount: item.discount, // Assuming the discount is available in the item object
      supplier_id: item.supplier_id, // Assuming the supplier ID is available
      quantity: item.quantity,
      imageUrl: item.image_url, // Assuming image_url is present in the item
    }));
  
    const orderData = {
      cart_id: items[0].cart_id, // Replace with actual cart ID if necessary
      total: subtotal, // Total from state
      phone_number: phoneNumber, // Phone number from state
      items: orderItems,
    };
  
    try {
      setOverlayLoader(true); // Show loader while placing the order
      const response = await fetch('http://192.168.29.14:8005/orders/createOrder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
  
      const data = await response.json();
             console.log(data, 'gggg')
      if (response.ok) {
        // Order placed successfully
        Alert.alert('Success', 'Your order has been placed successfully!');
        // Optionally clear cart or navigate to order confirmation page
        clearCart();
        router.push(`/orderConfirmation/${data.order_id}`);
      } else {
        // Order placement failed
        Alert.alert('Error', `Failed to place order: ${data.message || 'Please try again later.'}`);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Something went wrong while placing the order.');
    } finally {
      setOverlayLoader(false); // Hide loader after the operation is complete
    }
  };

  const togglePaymentMethods = () => {
    setIsPaymentMethodsOpen(!isPaymentMethodsOpen);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: '#f0f0f0' }]}>
      <Text style={styles.header}>Checkout</Text>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Items</Text>
        { <Button style= {styles.clearCart} onPress={clearCart}>Clear Cart</Button>}
        {items.length === 0 ? (
          <Text>No items in the cart.</Text>
        ) : (
          items.map(item => (
            <View style={styles.itemContainer} key={`${item.product_id}-${item.size}`}>
              {/* Wrap the item in TouchableOpacity to handle navigation */}
              <TouchableOpacity
                onPress={() => router.push(`/productDetail/${item.product_id}/${item.category}/${item.sub_category}`)}
                style={styles.item} // You can style this TouchableOpacity as needed
              >
                <Image
                  source={{ uri: item.image_url.replace('dl=0', 'raw=1') }}
                  style={styles.itemImage}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.product_name}</Text>
                  <Text style={styles.itemSize}>Size: {item.size}</Text>
                  <Text style={styles.itemPrice}>₹{(item.price * item.quantity).toFixed(2)}</Text>
                </View>
              </TouchableOpacity>

              {/* Sold Out message */}
              {item.available_quantity === 0 ? (
                <View style={styles.soldout}>Sold Out</View>
              ) : (
                <View style={styles.stockContainer}>
                  <View style={styles.quantityContainer}>
                    <TouchableOpacity onPress={() => handleUpdateQuantity(item.product_id, 'decrement', item.size)}>
                      <Text style={styles.quantityButton}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>{item.quantity >= item.available_quantity ? item.available_quantity : item.quantity}</Text>
                    <TouchableOpacity onPress={() => handleUpdateQuantity(item.product_id, 'increment', item.size)}>
                      <Text style={styles.quantityButton}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <View>{item.quantity >= item.available_quantity && <Text style={styles.insufficientStockText}>Insufficient stock. Added available quantity: <Text>{item.available_quantity}</Text></Text>}</View>
                </View>
              )}
            </View>
          ))
        )}
      </View>

      <View style={styles.paymentAccordion}>
        <TouchableOpacity onPress={togglePaymentMethods} style={styles.accordionHeader}>
          <Text style={styles.accordionTitle}>Payment Methods</Text>
        </TouchableOpacity>

        {isPaymentMethodsOpen && (
          <View style={styles.accordionContent}>
            <Text onPress={() => handlePaymentMethodSelect('COD')} style={styles.paymentButton}>
              Cash on Delivery (COD)
            </Text>

            <Text onPress={() => handlePaymentMethodSelect('Google Pay')} style={styles.paymentButton}>
              Google Pay
            </Text>
          </View>
        )}
      </View>

      <View style={styles.total}>
        <Text style={styles.totalText}>Total: ₹{subtotal.toFixed(2)}</Text>
        <Text style={styles.selectedPaymentText}>Payment Method: {selectedPaymentMethod || 'None'}</Text>
      </View>

      <Button mode="contained" onPress={handlePlaceOrder} style={styles.payButton}>
        Proceed to Pay
      </Button>

      {/* Overlay Loader */}
      {overlayLoader && (
        <View style={styles.overlay}>
          <Text style={styles.loaderText}>Updating...</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  clearCart: {
    display: 'flex',
    justifyContent: 'flex-end'
 },
  Button: {
    display: 'flex',
    alignItems: 'flex-end',
    backgroundColor: '#000' ,
    padding: 10,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  
  section: {
    marginBottom: 20,
  },
  soldout: {
    color: 'red'
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
    elevation: 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImage: {
    width: 50,
    height: 50,
    marginRight: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  itemDetails: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    width: 158
  },
  itemSize: {
    fontSize: 14,
    color: '#666',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockContainer: {
    flexDirection: 'column',
    width: 100
  },
  quantityButton: {
    fontSize: 20,
    marginHorizontal: 15,
    padding: 5,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
  },
  quantityText: {
    fontSize: 16,
  },
  removeButton: {
    marginTop: 10,
    backgroundColor: '#e74c3c',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  total: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 10,
    paddingLeft: 10,
    fontSize: 16,
    borderRadius: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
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
  insufficientStockText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
  },
  paymentAccordion: {
    marginBottom: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  accordionHeader: {
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  accordionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  accordionContent: {
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  paymentButton: {
    marginBottom: 10,
  },
  selectedPaymentText: {
    fontSize: 16,
    color: '#666',
  },
  payButton: {
    marginTop: 20,
  }
});

export default CheckoutPage;
