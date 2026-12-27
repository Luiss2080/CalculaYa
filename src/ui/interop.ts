/** Las vistas animadas de React Native también aceptan className (NativeWind). */
import { cssInterop } from 'nativewind';
import { Animated } from 'react-native';

cssInterop(Animated.View, { className: 'style' });
cssInterop(Animated.Text, { className: 'style' });
