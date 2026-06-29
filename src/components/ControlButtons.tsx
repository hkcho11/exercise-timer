import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { TimerPhase } from '../types';

interface ControlButtonsProps {
  phase: TimerPhase;
  isPaused: boolean;
  onStart: () => void;
  onTogglePause: () => void;
  onStop: () => void;
  onConfirmDone: () => void;
}

export function ControlButtons({ phase, isPaused, onStart, onTogglePause, onStop, onConfirmDone }: ControlButtonsProps) {
  if (phase === 'IDLE') {
    return (
      <View style={styles.row}>
        <TouchableOpacity style={styles.primaryButton} onPress={onStart}>
          <Text style={styles.primaryText}>시작</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'DONE') {
    return (
      <View style={styles.row}>
        <TouchableOpacity style={styles.primaryButton} onPress={onConfirmDone}>
          <Text style={styles.primaryText}>확인</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <TouchableOpacity style={styles.secondaryButton} onPress={onTogglePause}>
        <Text style={styles.secondaryText}>{isPaused ? '재개' : '일시정지'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.stopButton} onPress={onStop}>
        <Text style={styles.stopText}>종료</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 16, paddingVertical: 24 },
  primaryButton: { backgroundColor: '#0a84ff', paddingVertical: 16, paddingHorizontal: 48, borderRadius: 14 },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  secondaryButton: { backgroundColor: '#2c2c2e', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 14 },
  secondaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  stopButton: { backgroundColor: '#2c2c2e', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 14 },
  stopText: { color: '#ff3b30', fontSize: 16, fontWeight: '600' },
});
