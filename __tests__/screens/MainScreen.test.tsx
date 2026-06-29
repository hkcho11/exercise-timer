// __tests__/screens/MainScreen.test.tsx
import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { MainScreen } from '../../src/screens/MainScreen';

jest.mock('expo-av');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.useFakeTimers();

describe('MainScreen', () => {
  it('renders settings in IDLE state', async () => {
    const result = await render(<MainScreen />);
    expect(result.getByText('운동 시간')).toBeTruthy();
    expect(result.getByText('라운드 수')).toBeTruthy();
    expect(result.getByText('쉬는 시간')).toBeTruthy();
    expect(result.getByText('시작')).toBeTruthy();
  });

  it('shows timer after pressing 시작', async () => {
    const result = await render(<MainScreen />);
    await act(async () => {
      fireEvent.press(result.getByText('시작'));
    });
    expect(result.getByText('운동 중')).toBeTruthy();
  });

  it('returns to IDLE after pressing 종료', async () => {
    const result = await render(<MainScreen />);
    await act(async () => {
      fireEvent.press(result.getByText('시작'));
    });
    await act(async () => {
      fireEvent.press(result.getByText('종료'));
    });
    expect(result.getByText('시작')).toBeTruthy();
  });
});
