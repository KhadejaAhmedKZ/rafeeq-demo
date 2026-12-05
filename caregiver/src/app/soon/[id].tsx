import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ComingSoon } from '../../components/ComingSoon';
import { soonTitles } from '../../data/mock';

export default function SoonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const title = soonTitles[String(id)] ?? 'This page';
  return <ComingSoon title={title} />;
}
