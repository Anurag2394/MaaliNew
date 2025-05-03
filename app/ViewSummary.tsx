import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native';
import { Card, List } from 'react-native-paper';
import formatDateHandler from '@/utiles/formatDate';
import { router } from 'expo-router';
import Product from './Product';

const ViewSummary = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true); // To handle loading state
  const [error, setError] = useState(null); // To handle any potential errors




  const handlePress = (id) => {
    router.push(`/orderConfirmation/${id}`)

  }

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Make the API call
        const response = await fetch('http://192.168.29.14:8005/orders/getOrdersByCustomer?phone_number=7417422095');
        const data = await response.json(); // Assuming the response is in JSON format

        setOrders(data.orders); // Update the orders state with the response data
      } catch (err) {
        setError('Failed to fetch orders'); // Handle error case
      } finally {
        setLoading(false); // Stop loading after the API call is finished
      }
    };

    fetchOrders(); // Call the function to fetch data
  }, []); // Empty dependency array to run the effect only once when the component mounts

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  console.log(orders, 'jjjj')

  return (
    <ScrollView style={styles.container}>
      {/* Previous Orders Section */}
      <Card style={styles.card}>
        <Card.Title title="Previous Orders" left={(props) => <List.Icon {...props} icon="history" />} />
        
        <FlatList
          data={orders}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handlePress(item.order_id)}>
            <View style={[styles.orderItem, getOrderSpacing(item.status)]}>
               <View style={styles.flexImage} >
                {item.items.map((product, index) => (
                  <Image
                    source={{ uri: product.image_url.replace('dl=0', 'raw=1') }}
                    style={styles.image}
                    resizeMode="cover"
                    key= {index}
                  />
                
              ))}
              </View>
              <Text style={[styles.orderStatus, getStatusStyle(item.status)]}>Order: {item.status}</Text>
              <View style= {styles.total}>   
              <Text style={styles.orderDate}>Placed at: {formatDateHandler(item.created_at)}</Text>
              <Text style= {styles.price}>₹{item.total_price}</Text>
              </View>
           
             
              {/* Get Help Button (styled as a link) */}
              <TouchableOpacity onPress={() => router.push('/GetHelpScreen')} style={styles.getHelpContainer}>
                <Text style={styles.getHelpLink}>Need Help?</Text>
              </TouchableOpacity>
            </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.order_id.toString()} // Ensure item.id is converted to string
        />
      </Card>
    </ScrollView>
  );
};

// Helper function to apply color to order status
const getStatusStyle = (status) => {
  switch (status) {
    case 'delivered':
      return { color: '#28a745' }; // Green for Delivered
    case 'pending':
      return { color: '#ffc107' }; // Yellow for Pending
    case 'cancelled':
      return { color: 'red' }; // Red for Cancelled
    default:
      return { color: '#6c757d' }; // Grey for unknown status
  }
};

// Helper function to apply dynamic spacing based on status
const getOrderSpacing = (status) => {
  switch (status) {
    case 'delivered':
      return { paddingBottom: 20 }; // More space after delivered orders
    case 'pending':
      return { paddingBottom: 15 }; // Moderate space for pending orders
    case 'cancelled':
      return { paddingBottom: 30 }; // More space after cancelled orders (highlight)
    default:
      return { paddingBottom: 10 }; // Default space for unknown statuses
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa', // Soft light gray background for a clean feel
    paddingTop: 20,
  },
  card: {
    marginVertical: 12,
    marginHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#fff',
    elevation: 3, // Slight shadow to give depth
    borderColor: '#e0e0e0',
    borderWidth: 1,
  },
  flexImage: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 10,

  },
  orderItem: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderDate: {
    fontSize: 13,
    color: '#808080', // Dark gray for text
  },
  price: {
   fontSize: 15,
   fontWeight: 700,
   color: '#000'
  },
  orderStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 5,
  },
  productSummary: {
    marginTop: 12,
    display: 'flex',
    flexDirection: 'row'
  },
  total: {
   display: 'flex',
   justifyContent: 'space-between',
   alignItems: 'center',
   flexDirection: 'row',
   fontSize: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600', // Make the product name stand out more
    color: '#212529', // Darker color for product name
  },
  productPrice: {
    fontSize: 14,
    color: '#868e96', // Light gray for price
    marginTop: 4,
  },
  image: {
    height: 50,
    width: 50,
    display: 'flex'
  },
  getHelpContainer: {
    marginTop: 15,
    alignItems: 'flex-start',
  },
  getHelpLink: {
    fontSize: 15,
    color: '#007bff',
    textDecorationLine: 'underline',
    fontWeight: '500', // Slightly lighter weight to feel more modern
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 18,
  },
});

export default ViewSummary;
