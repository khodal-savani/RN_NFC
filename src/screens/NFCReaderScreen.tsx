import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import NfcManager, {NfcTech, Ndef} from 'react-native-nfc-manager';

const {width} = Dimensions.get('window');

interface NFCTag {
  id: string;
  type: string;
  techTypes: string[];
  ndefMessage?: any[];
  timestamp: Date;
}

const NFCReaderScreen: React.FC = () => {
  const [isNFCSupported, setIsNFCSupported] = useState<boolean>(false);
  const [isNFCEnabled, setIsNFCEnabled] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedTags, setScannedTags] = useState<NFCTag[]>([]);
  const [lastScannedTag, setLastScannedTag] = useState<NFCTag | null>(null);

  useEffect(() => {
    initializeNFC();
    return () => {
      NfcManager.cancelTechnologyRequest().catch(() => {});
      NfcManager.close();
    };
  }, []);  

  const initializeNFC = async () => {
    try {
      const supported = await NfcManager.isSupported();
      setIsNFCSupported(supported);

      if (supported) {
        await NfcManager.start();
        const enabled = await NfcManager.isEnabled();
        setIsNFCEnabled(enabled);
      }
    } catch (error) {
      console.error('NFC initialization error:', error);
      Alert.alert('Error', 'Failed to initialize NFC');
    }
  };

  const startNFCScanning = async () => {
    if (!isNFCSupported || !isNFCEnabled) {
      Alert.alert(
        'NFC Not Available',
        'NFC is not supported or enabled on this device'
      );
      return;
    }

    try {
      setIsScanning(true);
      
      await NfcManager.requestTechnology(NfcTech.Ndef);

      const tag = await NfcManager.getTag();
      
      if (tag) {
        const newTag: NFCTag = {
          id: tag.id || 'Unknown',
          type: tag.type || 'Unknown',
          techTypes: tag.techTypes || [],
          ndefMessage: tag.ndefMessage,
          timestamp: new Date(),
        };
        
        setLastScannedTag(newTag);
        setScannedTags(prev => [newTag, ...prev.slice(0, 9)]);

        Alert.alert(
          'NFC Tag Detected!',
          `Tag ID: ${newTag.id}\nType: ${newTag.type}`,
          [{text: 'OK'}]
        );
      }
    } catch (error) {
      console.error('NFC scanning error:', error);
      Alert.alert('Scanning Error', 'Failed to scan NFC tag');
    } finally {
      setIsScanning(false);
      NfcManager.cancelTechnologyRequest();
    }
  };

  const stopNFCScanning = () => {
    setIsScanning(false);
    NfcManager.cancelTechnologyRequest();
  };

  const clearHistory = () => {
    setScannedTags([]);
    setLastScannedTag(null);
  };

  const formatTagData = (tag: NFCTag) => {
    let data = `ID: ${tag.id}\nType: ${tag.type}\nTech: ${tag.techTypes.join(', ')}`;
    
    if (tag.ndefMessage && tag.ndefMessage.length > 0) {
      const records = tag.ndefMessage.map((record: any) => {
        try {
          return Ndef.text.decodePayload(record.payload);
        } catch {
          return 'Binary data';
        }
      });
      data += `\nData: ${records.join(', ')}`;
    }
    
    return data;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>NFC Reader</Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, {backgroundColor: isNFCSupported ? '#4CAF50' : '#F44336'}]} />
          <Text style={styles.statusText}>
            {isNFCSupported ? (isNFCEnabled ? 'NFC Ready' : 'NFC Disabled') : 'NFC Not Supported'}
          </Text>
        </View>
      </View>

      <View style={styles.scanSection}>
        <TouchableOpacity
          style={[
            styles.scanButton,
            isScanning && styles.scanButtonActive,
            (!isNFCSupported || !isNFCEnabled) && styles.scanButtonDisabled
          ]}
          onPress={isScanning ? stopNFCScanning : startNFCScanning}
          disabled={!isNFCSupported || !isNFCEnabled}
        >
          <View style={styles.scanButtonContent}>
            <View style={[styles.nfcIcon, isScanning && styles.nfcIconActive]}>
              <Text style={styles.nfcIconText}>NFC</Text>
            </View>
            <Text style={[styles.scanButtonText, isScanning && styles.scanButtonTextActive]}>
              {isScanning ? 'Scanning...' : 'Tap to Scan'}
            </Text>
          </View>
        </TouchableOpacity>

        {isScanning && (
          <View style={styles.scanningIndicator}>
            <View style={styles.pulseRing} />
            <Text style={styles.scanningText}>Hold your device near an NFC tag</Text>
          </View>
        )}
      </View>

      {lastScannedTag && (
        <View style={styles.lastTagSection}>
          <Text style={styles.sectionTitle}>Last Scanned Tag</Text>
          <View style={styles.tagCard}>
            <Text style={styles.tagData}>{formatTagData(lastScannedTag)}</Text>
            <Text style={styles.timestamp}>
              {lastScannedTag.timestamp.toLocaleTimeString()}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.historySection}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>Scan History</Text>
          {scannedTags.length > 0 && (
            <TouchableOpacity onPress={clearHistory} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView style={styles.historyList} showsVerticalScrollIndicator={false}>
          {scannedTags.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No NFC tags scanned yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Tap the scan button above to start reading NFC tags
              </Text>
            </View>
          ) : (
            scannedTags.map((tag, index) => (
              <View key={`${tag.id}-${tag.timestamp.getTime()}`} style={styles.historyItem}>
                <View style={styles.historyItemHeader}>
                  <Text style={styles.historyItemTitle}>Tag #{scannedTags.length - index}</Text>
                  <Text style={styles.historyItemTime}>
                    {tag.timestamp.toLocaleTimeString()}
                  </Text>
                </View>
                <Text style={styles.historyItemData}>{formatTagData(tag)}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#6c757d',
  },
  scanSection: {
    padding: 20,
    alignItems: 'center',
  },
  scanButton: {
    width: width * 0.8,
    height: 120,
    borderRadius: 20,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  scanButtonActive: {
    backgroundColor: '#28a745',
  },
  scanButtonDisabled: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  scanButtonContent: {
    alignItems: 'center',
  },
  nfcIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  nfcIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  nfcIconText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scanButtonTextActive: {
    color: '#fff',
  },
  scanningIndicator: {
    marginTop: 20,
    alignItems: 'center',
  },
  pulseRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(40, 167, 69, 0.3)',
    marginBottom: 10,
  },
  scanningText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  lastTagSection: {
    margin: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  tagCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tagData: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  timestamp: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 8,
    textAlign: 'right',
  },
  historySection: {
    flex: 1,
    margin: 20,
    marginTop: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#dc3545',
    borderRadius: 6,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  historyList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
  },
  historyItemTime: {
    fontSize: 12,
    color: '#6c757d',
  },
  historyItemData: {
    fontSize: 12,
    color: '#6c757d',
    lineHeight: 16,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});

export default NFCReaderScreen;