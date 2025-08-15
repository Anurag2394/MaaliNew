const ENV = {
  dev: {
    BASE_URL: 'http://192.168.29.14:8000',
    API_URL: 'http://192.168.29.14:8002',
    CART_URL: 'http://192.168.29.14:8002',
    LOGIN_URL: 'http://192.168.29.14:8002',
    ORDERS_URL: 'http://192.168.29.14:8005',
    SEARCH_URL: 'http://192.168.29.14:8004',
    ORDER_URL: 'http://192.168.29.14:8005',
  },
  prod: {
    BASE_URL: 'https://api.maali.com',
    API_URL: 'https://api.maali.com',
    CART_URL: 'https://api.maali.com',
    LOGIN_URL: 'https://api.maali.com',
    ORDERS_URL: 'https://orders.maali.com',
    SEARCH_URL: 'https://search.maali.com',
    ORDER_URL: 'https://orders.maali.com',
  },
};

// Get the current environment
const getEnvVars = () => {
  // You can add logic here to determine the environment
  // For now, we'll use development
  return ENV.dev;
};

export default getEnvVars(); 