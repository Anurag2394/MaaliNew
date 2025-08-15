import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useColorScheme } from '@/hooks/useColorScheme';
import HeaderComponent from '@/components/HeaderComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, StyleSheet } from 'react-native';

import Login from '@/components/login';
import { getToken, getUserSession } from '@/utiles/auth'; // Import both functions

// Add type definition for user session
interface UserSession {
  phoneNumber?: string;
  [key: string]: any;
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Function to fetch cart item count and store it in AsyncStorage
const fetchCartItemCount = async (phoneNumber: string) => {
  try {
    const response = await fetch('http://192.168.29.14:8002/cart/getCartItemCount', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone_number: phoneNumber,  // Send phone_number in the request body
      }),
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
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0); // Store the cart item count
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  const [phoneNumber, setPhoneNumber] = useState(''); // Will be set from user session

  // Check if fonts are loaded, and fetch login status
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = await getToken(); // Get the token string
      const userSession = await getUserSession(); // Get user session data
      console.log(token, 'Token');
      console.log(userSession, 'User session');

      const isUserLoggedIn = !!token && !!userSession;
      setIsLoggedIn(isUserLoggedIn);
      
      if (userSession && userSession.phoneNumber) {
        setPhoneNumber(userSession.phoneNumber);
      } else {
        setPhoneNumber('');
      }

      // Hide splash screen after fonts and login check is complete
      SplashScreen.hideAsync();
    };

    if (loaded) {
      checkLoginStatus();
    }
  }, [loaded]);

  // Fetch cart item count as soon as the page loads (after login check)
  useEffect(() => {
    const getCartItemCountFromStorage = async () => {
      try {
        const storedCartItemCount = await AsyncStorage.getItem('cartItemCount');
        if (storedCartItemCount) {
          setCartItemCount(JSON.parse(storedCartItemCount)); // Use the stored value if available
        } else if (phoneNumber) {
          // If not in storage, fetch from API only if we have a phone number
          const count = await fetchCartItemCount(phoneNumber);
          setCartItemCount(count);
        }
      } catch (error) {
        console.error('Error retrieving cart item count from AsyncStorage:', error);
      }
    };

    // Only fetch cart data when login status is confirmed and phone number is available
    if (isLoggedIn && phoneNumber) {
      getCartItemCountFromStorage();
    }
  }, [isLoggedIn, phoneNumber]); // Run when the user logs in or phoneNumber changes

  if (!loaded) {
    return null; // Prevent rendering until fonts are loaded
  }

  // If user is not logged in, show the Login screen
  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        <PaperProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Login loginHandler={(value) => setIsLoggedIn(value)} />
          </ThemeProvider>
        </PaperProvider>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PaperProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <HeaderComponent cartItemCount={cartItemCount} />
          <Stack>
            <Stack.Screen 
              name="Maali"
              options={{ title: 'Home', headerShown: false }}  // Custom title for the Home screen
            />
            <Stack.Screen 
              name="product"
              options={{ title: 'Product Details', headerShown: false }}  // Custom title for the product screen
            />
            <Stack.Screen 
              name="checkout" 
              options={{ title: 'Checkout', headerShown: false }}  // Custom title for the checkout screen
            />
            <Stack.Screen 
              name="+not-found"
              options={{ headerShown: false }}  // Hide the header for this screen
            />
          </Stack>
        </ThemeProvider>
      </PaperProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Explicit white background
  },
});
