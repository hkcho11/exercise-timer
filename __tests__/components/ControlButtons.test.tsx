import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ControlButtons } from '../../src/components/ControlButtons';

describe('ControlButtons', () => {
  it('shows 시작 button in IDLE phase', async () => {
    const result = await render(
      <ControlButtons phase="IDLE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(result.getByText('시작')).toBeTruthy();
  });

  it('calls onStart when 시작 is pressed', async () => {
    const onStart = jest.fn();
    const result = await render(
      <ControlButtons phase="IDLE" isPaused={false} onStart={onStart} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    fireEvent.press(result.getByText('시작'));
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('shows 일시정지 and 종료 in EXERCISE phase', async () => {
    const result = await render(
      <ControlButtons phase="EXERCISE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(result.getByText('일시정지')).toBeTruthy();
    expect(result.getByText('종료')).toBeTruthy();
  });

  it('shows 재개 when paused', async () => {
    const result = await render(
      <ControlButtons phase="EXERCISE" isPaused={true} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(result.getByText('재개')).toBeTruthy();
  });

  it('shows 확인 button in DONE phase', async () => {
    const result = await render(
      <ControlButtons phase="DONE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(result.getByText('확인')).toBeTruthy();
  });

  it('calls onStop when 종료 is pressed', async () => {
    const onStop = jest.fn();
    const result = await render(
      <ControlButtons phase="EXERCISE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={onStop} onConfirmDone={jest.fn()} />
    );
    fireEvent.press(result.getByText('종료'));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
