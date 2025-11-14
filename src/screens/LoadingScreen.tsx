import { JSX } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

function LoadingScreen(): JSX.Element {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingIcon}>💰</Text>
      <ActivityIndicator size="large" color="#6366f1" />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

export default LoadingScreen