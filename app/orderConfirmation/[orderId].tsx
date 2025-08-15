import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Button, Alert, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import config from '@/config'; // Ensure this points to your config file

const OrderConfirmationPage = () => {
  const router = useRouter();
  const [orderDetails, setOrderDetails] = useState(null);
  const { orderId } = useLocalSearchParams();
  // const orderId = 'c04219ac-9e33-48c4-8adf-66db4c0a2dcc'; // Assuming `orderId` is passed in the URL

  const fetchOrderDetails = async () => {
    try {
      const response = await fetch(`${config.ORDER_URL}/orders/getOrderDetails?orderId=${orderId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }

      const data = await response.json();
      setOrderDetails(data.items); // Assuming the response has the 'results' field
    } catch (error) {
      console.error('Error fetching order details:', error);
      Alert.alert('Error', 'Something went wrong while fetching the order details.');
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  if (!orderDetails) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.orderStatus}>
      <Text style={styles.header}>{orderDetails.status}</Text>
      <Text style={styles.orderText}>Order ID: {orderId}</Text>
      </View>



      <View style={styles.itemsList}>
        <Text style={styles.sectionHeader}>Ordered Items</Text>
        {orderDetails.item_list.map((item, index) => (
          <View key={index} style={styles.itemContainer}>
            <View style={styles.data}><Image
              source={{ uri: item.imageUrl.replace('dl=0', 'raw=1') }}
              style={styles.image}
              resizeMode="cover"
            />

              <View>

                <Text> {item.product_name}</Text>
                <Text> <Text> {item.size}</Text> x {item.quantity}</Text>
               

              </View>
              </View>
              <View>
              <Text  style={styles.total}>₹{item.price}</Text></View>
          </View>
        ))}
      </View>

      <View>
        
        <Text style={styles.totalText}>Total: ₹{orderDetails.total}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Go to Home"
          onPress={() => router.push('/')} // Assuming you have a 'home' route
          color="#FF6F61"
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  total: {
     fontSize: 16,
     fontWeight: 600
  },
  data: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center'
  },
  header: {
    fontSize: 26,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
  },
  orderDetails: {
    marginBottom: 20,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  orderText: {
    fontSize: 16,
    color: '#777',
    marginBottom: 8,
    fontWeight: '400',
  },
  orderStatus: {
     display: 'flex',
     flexDirection: 'row',
     alignItems: 'center',
     gap: 10
  },
  totalText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 10,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  itemContainer: {
    marginBottom: 25,
    padding: 18,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  itemText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
    fontWeight: '400',
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginBottom: 15,
    marginRight: 15
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 18,
    color: '#888',
  },
  buttonContainer: {
    marginTop: 30,
    borderRadius: 8,
    overflow: 'hidden',
  },
  itemsList: {
    marginTop: 20,
    marginBottom: 20,
  },
});

export default OrderConfirmationPage;
