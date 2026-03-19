import React, { useState } from 'react';
import { 
  View, Text, TextInput, StyleSheet, ScrollView, 
  ActivityIndicator, StatusBar, SafeAreaView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const getWeatherIcon = (code: number): string => {
    if (code === 0 || code === 1) return 'sun';
    if (code === 2) return 'cloud';
    if (code === 3) return 'cloud';
    if (code >= 45 && code <= 48) return 'cloud-drizzle';
    if (code >= 51 && code <= 55) return 'cloud-drizzle';
    if (code >= 61 && code <= 65) return 'cloud-rain';
    if (code >= 66 && code <= 67) return 'cloud-rain';
    if (code >= 71 && code <= 77) return 'cloud-snow';
    if (code >= 80 && code <= 82) return 'cloud-rain';
    if (code >= 85 && code <= 86) return 'cloud-snow';
    if (code >= 95 && code <= 99) return 'cloud-lightning';
    return 'cloud';
  };

  const getWeatherText = (code: number): string => {
    const map: Record<number, string> = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      66: 'Freezing rain', 67: 'Freezing rain',
      71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
      80: 'Slight showers', 81: 'Moderate showers', 82: 'Violent showers',
      85: 'Slight snow showers', 86: 'Heavy snow showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Severe thunderstorm'
    };
    return map[code] || 'Unknown';
  };

  const getWeather = async () => {
    if (!city) return;
    setLoading(true);
    
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      const geoData = await geoRes.json();
      
      if (!geoData.results) {
        alert('City not found');
        setLoading(false);
        return;
      }

      const { latitude, longitude, name } = geoData.results[0];
      
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      const data = await weatherRes.json();
      
      const currentCode = data.current.weather_code;
      
      setWeather({
        city: name,
        temp: Math.round(data.current.temperature_2m),
        high: Math.round(data.daily.temperature_2m_max[0]),
        low: Math.round(data.daily.temperature_2m_min[0]),
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        description: getWeatherText(currentCode),
        icon: getWeatherIcon(currentCode)
      });

      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const forecastData = [];
      
      for (let i = 0; i < 7; i++) {
        const dayCode = data.daily.weather_code[i];
        
        forecastData.push({
          day: days[new Date(data.daily.time[i]).getDay()],
          high: Math.round(data.daily.temperature_2m_max[i]),
          low: Math.round(data.daily.temperature_2m_min[i]),
          icon: getWeatherIcon(dayCode)
        });
      }
      
      setForecast(forecastData);
    } catch (error) {
      alert('Error fetching weather');
    }
    setLoading(false);
  };

  return (
    <LinearGradient
      colors={['#1e3c72', '#2a5298']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollView}>
          <Text style={styles.title}>Weather</Text>
          
          <View style={styles.searchContainer}>
            <Icon name="search" size={20} color="#fff" style={styles.searchIcon} />
            <TextInput
              style={styles.input}
              placeholder="Search city..."
              placeholderTextColor="rgba(255,255,255,0.6)"
              value={city}
              onChangeText={setCity}
              onSubmitEditing={getWeather}
              returnKeyType="search"
            />
          </View>

          {loading && <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />}

          {weather && !loading && (
            <>
              <View style={styles.weatherCard}>
                <Text style={styles.cityName}>{weather.city}</Text>
                <Icon name={weather.icon} size={80} color="#FFD700" style={styles.mainIcon} />
                <Text style={styles.temp}>{weather.temp}°C</Text>
                <Text style={styles.desc}>{weather.description}</Text>
                
                <View style={styles.highLow}>
                  <Text style={styles.highLowText}>H: {weather.high}°</Text>
                  <Text style={styles.highLowText}>L: {weather.low}°</Text>
                </View>

                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Icon name="droplet" size={24} color="#fff" />
                    <Text style={styles.detailValue}>{weather.humidity}%</Text>
                    <Text style={styles.detailLabel}>Humidity</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Icon name="wind" size={24} color="#fff" />
                    <Text style={styles.detailValue}>{weather.wind} km/h</Text>
                    <Text style={styles.detailLabel}>Wind</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.forecastTitle}>7-Day Forecast</Text>
              
              {forecast.map((item, index) => (
                <View key={index} style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>{item.day}</Text>
                  <Icon name={item.icon} size={24} color="#FFD700" />
                  <View style={styles.forecastTempContainer}>
                    <Text style={styles.forecastHigh}>{item.high}°</Text>
                    <Text style={styles.forecastLow}>/{item.low}°</Text>
                  </View>
                </View>
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  title: { fontSize: 32, fontWeight: '300', color: '#fff', marginBottom: 30, textAlign: 'center' },
  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 30,
    paddingHorizontal: 20,
    marginBottom: 40
  },
  searchIcon: { marginRight: 10 },
  input: { 
    flex: 1, 
    height: 50, 
    color: '#fff',
    fontSize: 16
  },
  weatherCard: { 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 30,
    padding: 30,
    marginTop: 20
  },
  cityName: { fontSize: 28, color: '#fff', marginBottom: 10, fontWeight: '600' },
  mainIcon: { marginVertical: 10 },
  temp: { fontSize: 64, color: '#fff', fontWeight: '200' },
  desc: { fontSize: 18, color: '#fff', marginBottom: 20, textTransform: 'capitalize' },
  highLow: { flexDirection: 'row', gap: 20, marginBottom: 30 },
  highLowText: { fontSize: 16, color: '#fff' },
  detailsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 20
  },
  detailItem: { alignItems: 'center' },
  detailValue: { fontSize: 18, color: '#fff', marginTop: 5, fontWeight: '600' },
  detailLabel: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  forecastTitle: { fontSize: 22, color: '#fff', marginTop: 30, marginBottom: 15, fontWeight: '600' },
  forecastItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 8
  },
  forecastDay: { fontSize: 16, color: '#fff', width: 50, fontWeight: '500' },
  forecastTempContainer: { flexDirection: 'row', alignItems: 'center' },
  forecastHigh: { fontSize: 16, color: '#fff', fontWeight: '600' },
  forecastLow: { fontSize: 16, color: 'rgba(255,255,255,0.6)' }
});