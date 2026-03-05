import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { Product } from '../types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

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

interface Props {
  product: Product;
  onPress: () => void;
}

const ProductCard: React.FC<Props> = ({ product, onPress }) => {
  const [liked, setLiked] = useState(false);

  return (
    <TouchableOpacity
      style={s.card}
      activeOpacity={0.93}
      onPress={onPress}
    >
      <TouchableOpacity
        style={s.heart}
        onPress={() => setLiked(!liked)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={20}
          color={liked ? '#FF3B6F' : '#9CA3AF'}
        />
      </TouchableOpacity>

      <View style={s.imgBox}>
        <Image
          source={{ uri: product.image }}
          style={s.img}
          resizeMode="contain"
        />
      </View>

      <View style={s.info}>
        <Text style={s.brand}>
          {getBrand(product.title, product.category)}
        </Text>

        <Text style={s.title} numberOfLines={2}>
          {product.title}
        </Text>

        <Text style={s.price}>
          ${product.price.toFixed(2)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const s = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },

  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },

  imgBox: {
    width: '100%',
    height: 115,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  img: {
    width: '82%',
    height: '82%',
  },

  info: {
    gap: 2,
  },

  brand: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },

  title: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
    marginTop: 2,
  },

  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginTop: 5,
  },
});

export default ProductCard;