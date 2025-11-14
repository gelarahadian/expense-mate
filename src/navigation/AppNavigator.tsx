import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React, { useEffect, useState } from 'react'
import StartScreen from '../screens/StartScreen';
import TabNavigator from './TabNavigator';
import AuthScreen from '../screens/AuthScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoadingScreen from '../screens/LoadingScreen';

export type RootStackParamList = {
  StartScreen: undefined;
  Auth: undefined;
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>()

const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
    const [initialRoute, setInitialRoute] =
      useState<keyof RootStackParamList>('StartScreen');

    useEffect(() => {
      checkOnboarding();
    }, []);

    const checkOnboarding = async (): Promise<void> => {
      try {
        const onboarded = await AsyncStorage.getItem('onboarded');
        const token = await AsyncStorage.getItem('token');
        console.log(onboarded);
        console.log(token)

        if (token) {
          setInitialRoute('Dashboard');
        } else if (onboarded) {
          setInitialRoute('Auth');
        } else {
          setInitialRoute('StartScreen');
        }
      } catch (error) {
        console.error(error);
      } finally{
        setIsLoading(false)
      }
    };

      if (isLoading) {
        return <LoadingScreen />;
      }
  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{headerShown: false}}>
        <Stack.Screen name='StartScreen' component={StartScreen}></Stack.Screen>
        <Stack.Screen name="Auth" component={AuthScreen}/>
        <Stack.Screen name='Dashboard' component={TabNavigator}></Stack.Screen>
    </Stack.Navigator>
  )
}

export default AppNavigator