import React from 'react';
import { render } from '@testing-library/react-native';
import { TimerDisplay } from '../../src/components/TimerDisplay';

describe('TimerDisplay', () => {
  it('formats time as MM:SS', async () => {
    const result = await render(
      <TimerDisplay phase="EXERCISE" timeRemaining={154} currentRound={2} totalRounds={5} />
    );
    expect(result.getByText('02:34')).toBeTruthy();
  });

  it('shows round info during EXERCISE', async () => {
    const result = await render(
      <TimerDisplay phase="EXERCISE" timeRemaining={60} currentRound={3} totalRounds={5} />
    );
    expect(result.getByText('ROUND 3 / 5')).toBeTruthy();
  });

  it('shows 운동 중 label during EXERCISE', async () => {
    const result = await render(
      <TimerDisplay phase="EXERCISE" timeRemaining={60} currentRound={1} totalRounds={5} />
    );
    expect(result.getByText('운동 중')).toBeTruthy();
  });

  it('shows 쉬는 시간 label during REST', async () => {
    const result = await render(
      <TimerDisplay phase="REST" timeRemaining={30} currentRound={1} totalRounds={5} />
    );
    expect(result.getByText('쉬는 시간')).toBeTruthy();
  });

  it('shows 운동 완료 during DONE', async () => {
    const result = await render(
      <TimerDisplay phase="DONE" timeRemaining={0} currentRound={5} totalRounds={5} />
    );
    expect(result.getByText('운동 완료!')).toBeTruthy();
  });
});
