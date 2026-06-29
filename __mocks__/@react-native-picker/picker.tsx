import React from 'react';
import { View } from 'react-native';

export const Picker = ({ children, onValueChange, selectedValue, testID }: any) => (
  <View testID={testID}>{children}</View>
);
Picker.Item = ({ label, value }: any) => null;
