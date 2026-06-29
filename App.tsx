import React, { useRef, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import { MainScreen } from './src/screens/MainScreen';

export default function App() {
  const toggleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url === 'exercisetimer://toggle' && toggleRef.current) {
        toggleRef.current();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <MainScreen onToggleRef={toggleRef} />
    </>
  );
}
