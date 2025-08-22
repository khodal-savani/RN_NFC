import NfcManager, {NfcTech, Ndef, NfcEvents} from 'react-native-nfc-manager';
import {Platform} from 'react-native';

export interface NFCTagData {
  id: string;
  type: string;
  techTypes: string[];
  ndefMessage?: any[];
  maxSize?: number;
  isWritable?: boolean;
}

class NFCService {
  private static instance: NFCService;
  private isInitialized = false;

  static getInstance(): NFCService {
    if (!NFCService.instance) {
      NFCService.instance = new NFCService();
    }
    return NFCService.instance;
  }

  async initialize(): Promise<boolean> {
    try {
      const supported = await NfcManager.isSupported();
      if (!supported) {
        throw new Error('NFC is not supported on this device');
      }

      await NfcManager.start();
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('NFC initialization failed:', error);
      return false;
    }
  }

  async isEnabled(): Promise<boolean> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    return await NfcManager.isEnabled();
  }

  async readTag(): Promise<NFCTagData | null> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      const tag = await NfcManager.getTag();
      
      if (tag) {
        return {
          id: tag.id || 'Unknown',
          type: tag.type || 'Unknown',
          techTypes: tag.techTypes || [],
          ndefMessage: tag.ndefMessage,
          maxSize: tag.maxSize,
          isWritable: tag.isWritable,
        };
      }
      return null;
    } catch (error) {
      console.error('Tag reading failed:', error);
      throw error;
    } finally {
      NfcManager.cancelTechnologyRequest();
    }
  }

  async writeTextToTag(text: string): Promise<boolean> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      
      const bytes = Ndef.encodeMessage([Ndef.textRecord(text)]);
      await NfcManager.ndefHandler.writeNdefMessage(bytes);
      
      return true;
    } catch (error) {
      console.error('Tag writing failed:', error);
      throw error;
    } finally {
      NfcManager.cancelTechnologyRequest();
    }
  }

  async writeUrlToTag(url: string): Promise<boolean> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      
      const bytes = Ndef.encodeMessage([Ndef.uriRecord(url)]);
      await NfcManager.ndefHandler.writeNdefMessage(bytes);
      
      return true;
    } catch (error) {
      console.error('URL writing failed:', error);
      throw error;
    } finally {
      NfcManager.cancelTechnologyRequest();
    }
  }

  cleanup(): void {
    if (this.isInitialized) {
      NfcManager.stop();
      NfcManager.close();
      this.isInitialized = false;
    }
  }
}

export default NFCService;