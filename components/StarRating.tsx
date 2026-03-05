import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';

interface Props {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
}

const StarRating: React.FC<Props> = ({
  rating,
  count,
  size = 'sm',
}) => {
  const starSize = size === 'sm' ? 14 : 18;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star;
        const half = !filled && rating >= star - 0.5;

        return (
          <Ionicons
            key={star}
            name={
              filled
                ? 'star'
                : half
                ? 'star-half'
                : 'star-outline'
            }
            size={starSize}
            color={filled || half ? '#FFB800' : '#D1D5DB'}
          />
        );
      })}

      {count !== undefined && (
        <Text
          style={{
            fontSize: size === 'sm' ? 11 : 13,
            color: '#9CA3AF',
            marginLeft: 4,
          }}
        >
          ({count})
        </Text>
      )}
    </View>
  );
};

export default StarRating;