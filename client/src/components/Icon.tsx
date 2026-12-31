import { useId } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { IconName, ICONS } from '@/data/icons';
import { color } from '@/lib/theme';

export const Icon = ({ name, size }: { name: IconName; size: number }) => {
  // In a browser gradient ids are shared by the whole page, so each icon needs its own.
  const id = useId().replace(/\W/g, '');
  const xml = ICONS[name].replace(/id="|url\(#/g, (start) => `${start}${id}`);
  return <SvgXml xml={xml} width={size} height={size} />;
};

export const IconCircle = ({ name, size }: { name: IconName; size: number }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: color.surface,
      borderWidth: 1,
      borderColor: color.line
    }}
  >
    <Icon name={name} size={Math.round(size * 0.6)} />
  </View>
);
