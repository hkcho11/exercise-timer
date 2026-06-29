import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TimerPhase } from '../types';

interface TimerDisplayProps {
  phase: TimerPhase;
  timeRemaining: number;
  currentRound: number;
  totalRounds: number;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerDisplay({ phase, timeRemaining, currentRound, totalRounds }: TimerDisplayProps) {
  if (phase === 'DONE') {
    return (
      <View style={styles.container}>
        <Text style={styles.doneText}>운동 완료!</Text>
        <Text style={styles.doneSubText}>총 {totalRounds} 라운드 완료</Text>
      </View>
    );
  }

  if (phase === 'IDLE') return null;

  const phaseLabel = phase === 'EXERCISE' ? '운동 중' : '쉬는 시간';
  const phaseColor = phase === 'EXERCISE' ? '#ff3b30' : '#ffd60a';

  return (
    <View style={styles.container}>
      <Text style={styles.roundText}>ROUND {currentRound} / {totalRounds}</Text>
      <Text style={[styles.phaseLabel, { color: phaseColor }]}>{phaseLabel}</Text>
      <Text style={styles.timeText}>{formatTime(timeRemaining)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  roundText: { fontSize: 18, color: '#aaa', marginBottom: 8 },
  phaseLabel: { fontSize: 22, fontWeight: '600', marginBottom: 16 },
  timeText: { fontSize: 80, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'] },
  doneText: { fontSize: 36, fontWeight: '700', color: '#30d158', marginBottom: 8 },
  doneSubText: { fontSize: 18, color: '#aaa' },
});
