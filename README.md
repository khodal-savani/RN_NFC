# NFC Reader App

A React Native CLI application with NFC reading and writing capabilities.

## Features

- 📱 NFC tag reading and writing
- 📊 Scan history tracking
- 🎨 Beautiful, modern UI design
- 🔒 Proper permission handling
- 📱 Cross-platform support (iOS/Android)

## Prerequisites

### iOS
- Xcode 12 or later
- iOS 11.0 or later (for NFC support)
- Physical device (NFC doesn't work in simulator)

### Android
- Android Studio
- Android 4.4 (API level 19) or later
- Physical device with NFC capability

## Installation

1. Clone the project
2. Install dependencies:
   ```bash
   npm install
   ```

3. For iOS:
   ```bash
   cd ios && pod install && cd ..
   npm run ios
   ```

4. For Android:
   ```bash
   npm run android
   ```

## NFC Permissions

### iOS
The app automatically requests NFC permissions. Make sure your device supports NFC and it's enabled in Settings.

### Android
NFC permissions are declared in the AndroidManifest.xml and will be requested at runtime.

## Usage

1. **Scan NFC Tags**: Tap the "Tap to Scan" button and hold your device near an NFC tag
2. **View History**: See all previously scanned tags in the history section
3. **Clear History**: Use the clear button to remove scan history

## NFC Tag Types Supported

- NDEF (NFC Data Exchange Format)
- Text records
- URL records
- Custom data formats

## Development

To run in development mode:

```bash
npm start
```

Then press 'a' for Android or 'i' for iOS.

## Building for Production

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
Open the project in Xcode and build for release.

## Troubleshooting

1. **NFC not working**: Ensure you're testing on a physical device with NFC capability
2. **Permission denied**: Check that NFC permissions are granted in device settings
3. **Build errors**: Make sure all native dependencies are properly linked

## Dependencies

- `react-native-nfc-manager`: Core NFC functionality
- `react-native-permissions`: Permission handling
- `react-native-vector-icons`: UI icons
- `react-native-safe-area-context`: Safe area handling