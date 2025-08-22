import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import NFCReaderScreen from './src/screens/NFCReaderScreen';

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <NFCReaderScreen />
    </SafeAreaProvider>
  );
};

export default App;