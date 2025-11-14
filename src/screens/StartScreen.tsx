import React, { useRef, useState } from 'react'
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Kelola Keuangan dengan Mudah',
    description:
      'Catat semua pemasukan dan pengeluaran Anda dalam satu aplikasi',
    icon: '💰',
  },
  {
    id: '2',
    title: 'Pantau Saldo Real-time',
    description: 'Lihat total saldo Anda secara otomatis dan real-time',
    icon: '📊',
  },
  {
    id: '3',
    title: 'Riwayat Transaksi Lengkap',
    description: 'Akses semua riwayat transaksi kapan saja dan dimana saja',
    icon: '📋',
  },
];


const StartScreen = ({navigation}: any) => {
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const ref = useRef<FlatList>(null);

    const updateCurrentSlideIndex = (e: any) => {
      const contentOffsetX = e.nativeEvent.contentOffset.x;
      const currentIndex = Math.round(contentOffsetX / width);
      setCurrentSlideIndex(currentIndex);
    };

    const goToNextSlide = () => {
      const nextSlideIndex = currentSlideIndex + 1;
      if (nextSlideIndex != slides.length) {
        const offset = nextSlideIndex * width;
        ref?.current?.scrollToOffset({ offset });
        setCurrentSlideIndex(nextSlideIndex);
      }
    };

    const skip = async () => {
      await AsyncStorage.setItem('onboarded', 'true');
      navigation.replace('Auth');
    };

    const finishOnBoarding = async () => {
      await AsyncStorage.setItem('onboarded', 'true');
      navigation.replace('Auth');
    };

     const Slide = ({ item }: any) => {
       return (
         <View style={styles.slide}>
           <View style={styles.iconContainer}>
             <Text style={styles.icon}>{item.icon}</Text>
           </View>
           <Text style={styles.title}>{item.title}</Text>
           <Text style={styles.description}>{item.description}</Text>
         </View>
       );
     };

     const Footer = () => {
       return (
         <View style={styles.footer}>
           {/* Indicator */}
           <View style={styles.indicatorContainer}>
             {slides.map((_, index) => (
               <View
                 key={index}
                 style={[
                   styles.indicator,
                   currentSlideIndex == index && styles.activeIndicator,
                 ]}
               />
             ))}
           </View>

           {/* Buttons */}
           <View style={styles.buttonContainer}>
             {currentSlideIndex == slides.length - 1 ? (
               <TouchableOpacity style={styles.btn} onPress={finishOnBoarding}>
                 <Text style={styles.btnText}>Mulai</Text>
               </TouchableOpacity>
             ) : (
               <View style={styles.buttonRow}>
                 <TouchableOpacity style={styles.skipBtn} onPress={skip}>
                   <Text style={styles.skipBtnText}>Lewati</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={styles.btn} onPress={goToNextSlide}>
                   <Text style={styles.btnText}>Lanjut</Text>
                 </TouchableOpacity>
               </View>
             )}
           </View>
         </View>
       );
     };
  return (
    <View style={styles.container}>
      <FlatList
        ref={ref}
        onMomentumScrollEnd={updateCurrentSlideIndex}
        data={slides}
        renderItem={({ item }) => <Slide item={item} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
      />
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    flex: 1,
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#f0f4ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  icon: {
    fontSize: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 24,
  },
  footer: {
    height: height * 0.25,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  indicator: {
    height: 8,
    width: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#6366f1',
    width: 24,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btn: {
    flex: 1,
    backgroundColor: '#6366f1',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  skipBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  skipBtnText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default StartScreen