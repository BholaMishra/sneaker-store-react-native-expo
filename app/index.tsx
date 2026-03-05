import { useState } from 'react';
import {
    FlatList,
    Image,
    Platform,
    RefreshControl,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import SearchBar from '../components/SearchBar';

import { useProducts, useSearch } from '../hooks/useProducts';
import { Product } from '../types';

export default function HomeScreen() {
  const router = useRouter();

  const { products, loading, error, isOffline, refetch } = useProducts();
  const { query, setQuery, filtered } = useSearch(products);

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      onPress={() => router.push(`/product/${item.id}` as any)}
    />
  );

  const tabIcons = [
    {
      icon: require('../assets/images/home.png'),
      active: require('../assets/images/home.png'),
    },
    {
      icon: require('../assets/images/homee.png'),
      active: require('../assets/images/homee.png'),
    },
    {
      icon: require('../assets/images/shopping.png'),
      active: require('../assets/images/shopping.png'),
    },
    {
      icon: require('../assets/images/like.png'),
      active: require('../assets/images/like.png'),
    },
    {
      icon: require('../assets/images/profile.png'),
      active: require('../assets/images/profile.png'),
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.menuBtn}>
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
        </TouchableOpacity>

        <SearchBar value={query} onChangeText={setQuery} />
      </View>

      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>Sneakers</Text>
          <Text style={styles.productCount}>
            {filtered.length} products found
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Image
              source={require('../assets/images/updown.png')}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn}>
            <Image
              source={require('../assets/images/filter.png')}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Offline Banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="wifi-outline" size={13} color="#92400E" />
          <Text style={styles.offlineText}>
            {' '}
            Offline – Showing cached data
          </Text>
        </View>
      )}

      {/* Content */}
      {loading ? (
        <FlatList
          data={[1, 2, 3, 4, 5, 6]}
          keyExtractor={(item) => item.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={() => <ProductCardSkeleton />}
        />
      ) : error && filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Failed to load products</Text>

          <TouchableOpacity style={styles.retryBtn} onPress={refetch}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="search-outline" size={48} color="#D1D5DB" />
          <Text style={styles.emptyText}>
            No results for "{query}"
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#111827"
            />
          }
        />
      )}

      {/* Bottom Tab Bar */}
      <View style={styles.bottomBar}>
        {tabIcons.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.tabItem}
            onPress={() => setActiveTab(index)}
          >
            <Image
              source={activeTab === index ? item.active : item.icon}
              style={[
                styles.tabIcon,
                {
                  tintColor:
                    activeTab === index ? '#BE8AFF' : '#FFFFFF',
                },
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 8,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: '#F4F4F4',
  },

  menuBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    gap: 5,
    marginTop: 30,
  },

  menuLine: {
    height: 2,
    width: 22,
    backgroundColor: '#111827',
    borderRadius: 2,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },

  productCount: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },

  headerActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },

  iconBtn: {
    width: 38,
    height: 38,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    width: 20,
    height: 20,
  },

  offlineBanner: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  offlineText: {
    fontSize: 12,
    color: '#92400E',
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },

  row: {
    justifyContent: 'space-between',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  errorText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '600',
  },

  retryBtn: {
    backgroundColor: '#111827',
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 12,
  },

  retryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  emptyText: {
    color: '#6B7280',
    fontSize: 15,
    marginTop: 8,
  },

  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },

  tabIcon: {
    width: 18,
    height: 18,
  },
});