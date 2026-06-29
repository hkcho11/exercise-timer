import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';

interface DrumRollPickerProps {
  values: number[];
  selectedValue: number;
  onValueChange: (value: number) => void;
  formatValue: (value: number) => string;
  visible: boolean;
  onClose: () => void;
  label: string;
}

export function DrumRollPicker({
  values,
  selectedValue,
  onValueChange,
  formatValue,
  visible,
  onClose,
  label,
}: DrumRollPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity onPress={onClose} style={styles.valueButton}>
        <Text style={styles.valueText}>{formatValue(selectedValue)}</Text>
      </TouchableOpacity>
      {visible && (
        <Picker
          testID="drum-picker"
          selectedValue={selectedValue}
          onValueChange={(v) => onValueChange(Number(v))}
          style={styles.picker}
        >
          {values.map((v) => (
            <Picker.Item key={v} label={formatValue(v)} value={v} />
          ))}
        </Picker>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  label: { fontSize: 14, color: '#888', marginBottom: 4 },
  valueButton: { paddingVertical: 8 },
  valueText: { fontSize: 32, fontWeight: '600', color: '#fff' },
  picker: { backgroundColor: '#1c1c1e', color: '#fff' },
});
