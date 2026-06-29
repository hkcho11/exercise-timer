import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DrumRollPicker } from '../../src/components/DrumRollPicker';

const values = [60, 120, 180];
const formatValue = (v: number) => {
  const m = Math.floor(v / 60);
  const s = v % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

describe('DrumRollPicker', () => {
  it('renders label', async () => {
    const result = await render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={true}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(result.getByText('운동 시간')).toBeTruthy();
  });

  it('does not render picker when visible is false', async () => {
    const result = await render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={false}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(result.queryByTestId('drum-picker')).toBeNull();
  });

  it('renders picker when visible is true', async () => {
    const result = await render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={true}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(result.getByTestId('drum-picker')).toBeTruthy();
  });
});
