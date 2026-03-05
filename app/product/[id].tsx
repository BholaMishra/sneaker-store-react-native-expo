import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import ProductDetailSkeleton from '../../components/ProductDetailSkeleton';
import StarRating from '../../components/StarRating';

import { fetchProductById } from '../../services/api';
import { Product } from '../../types';

const { width } = Dimensions.get('window');

const getBrand = (title: string, category: string): string => {
  const brands = ['Nike', 'Adidas', 'Converse', 'Puma', 'New Balance', 'Vans'];

  for (const b of brands) {
    if (title.toLowerCase().includes(b.toLowerCase())) {
      return b;
    }
  }

  const map: Record<string, string> = {
    "men's clothing": "Men's",
    "women's clothing": "Women's",
    jewelery: 'Jewelry',
    electronics: 'Tech',
  };

  return map[category] ?? title.split(' ')[0];
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [liked, setLiked] = useState(false);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        const data = await fetchProductById(Number(id));
        setProduct(data);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start();
      } catch (err: any) {
        setError(err?.message ?? 'Failed to load product');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAddToCart = () => {
    setAddedToCart(true);

    Alert.alert('✅ Added to Cart', `${product?.title} added!`, [
      { text: 'Continue Shopping', onPress: () => router.back() },
      { text: 'OK' },
    ]);

    setTimeout(() => setAddedToCart(false), 3000);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <ProductDetailSkeleton />
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <Text style={s.errorText}>
            {error ?? 'Product not found'}
          </Text>

          <TouchableOpacity
            onPress={() => router.back()}
            style={s.goBackBtn}
          >
            <Text style={s.goBackText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const thumbs = Array(6).fill(product.image);

  return (
    <SafeAreaView style={s.safe}>
      {/* Hero Section */}
      <View style={s.hero}>
        <View style={s.halfCircle} />

        {/* Navigation */}
        <View style={s.navRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={s.navBtn}
          >
            <Ionicons name="chevron-back" size={26} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setLiked(!liked)}
            style={s.navBtn}
          >
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={24}
              color={liked ? '#FF3B6F' : '#FFF'}
            />
          </TouchableOpacity>
        </View>

        {/* Main Product Image */}
        <Animated.View
          style={[
            s.heroImgBox,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Image
            source={{ uri: thumbs[selectedThumb] }}
            style={s.heroImg}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Thumbnail Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.thumbStrip}
        >
          {thumbs.map((t, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => setSelectedThumb(i)}
              style={[
                s.thumb,
                i === selectedThumb && s.thumbActive,
              ]}
            >
              <Image
                source={{ uri: t }}
                style={s.thumbImg}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product Info Sheet */}
      <Animated.ScrollView
        style={[s.sheet, { opacity: fadeAnim }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
      >
        <View style={s.brandRow}>
          <Text style={s.brand}>
            {getBrand(product.title, product.category)}
          </Text>

          <Text style={s.price}>
            ${product.price.toFixed(2)}
          </Text>
        </View>

        <Text style={s.title}>{product.title}</Text>

        <Text
          style={s.desc}
          numberOfLines={expanded ? undefined : 3}
        >
          {product.description}
        </Text>

        <TouchableOpacity
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={s.readMore}>
            {expanded ? 'Show less' : 'Read more'}
          </Text>
        </TouchableOpacity>

        <View style={s.ratingBox}>
          <Text style={s.ratingLabel}>Rating</Text>

          <StarRating
            rating={product.rating.rate}
            count={product.rating.count}
            size="md"
          />
        </View>
      </Animated.ScrollView>

      {/* Cart Footer */}
      <View style={s.footer}>
        <TouchableOpacity
          style={[s.cartBtn, addedToCart && s.cartBtnDone]}
          onPress={handleAddToCart}
          activeOpacity={0.9}
        >
          <Text style={s.cartBtnText}>
            {addedToCart
              ? '✓  ADDED TO CART'
              : 'ADD TO CART'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },

  errorText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },

  goBackBtn: {
    backgroundColor: '#FFFFFF20',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 12,
  },

  goBackText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  hero: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 16,
    overflow: 'hidden',
  },

  halfCircle: {
    position: 'absolute',
    top: -(width * 0.7),
    left: -(width * 0.15),
    width: width * 1.3,
    height: width * 1.3,
    borderRadius: (width * 1.3) / 2,
    backgroundColor: '#000000',
    zIndex: 0,
    marginTop: 2,
  },

  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 8,
    paddingBottom: 4,
    zIndex: 1,
  },

  navBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    zIndex: 1,
  },

  heroImgBox: {
    width,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  heroImg: {
    width: '78%',
    height: '100%',
  },

  thumbStrip: {
    paddingHorizontal: 16,
    gap: 8,
    paddingTop: 12,
    zIndex: 1,
  },

  thumb: {
    width: 58,
    height: 58,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D8D8DD',
  },

  thumbActive: {
    borderColor: '#000000',
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },

  thumbImg: {
    width: '70%',
    height: '70%',
  },

  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
  },

  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },

  price: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
    lineHeight: 21,
  },

  desc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
    marginTop: 12,
  },

  readMore: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
  },

  ratingBox: {
    marginTop: 20,
  },

  ratingLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },

  cartBtn: {
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cartBtnDone: {
    backgroundColor: '#10B981',
  },

  cartBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 2,
  },
});