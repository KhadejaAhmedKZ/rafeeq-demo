import React from 'react';
import { View } from 'react-native';
import { Slot } from 'expo-router';
import { AskFab, FloatingTabBar } from '../../components/FloatingTabBar';
import { colors } from '../../theme';

// The five main screens share one floating menu and the Ask Rafeeq button.
export default function TabsLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Slot />
      <AskFab />
      <FloatingTabBar />
    </View>
  );
}
