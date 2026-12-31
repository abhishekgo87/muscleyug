import { LinearGradient } from 'expo-linear-gradient';
import { useId } from 'react';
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
  <LinearGradient
    colors={color.badge}
    start={{ x: 0, y: 0 }}
    end={{ x: 0.8, y: 1 }}
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: color.edge
    }}
  >
    <Icon name={name} size={Math.round(size * 0.58)} />
  </LinearGradient>
);
