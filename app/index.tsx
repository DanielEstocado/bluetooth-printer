import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  NativeEventEmitter,
  NativeModules,
  PermissionsAndroid,
  Platform,
  Text,
  View,
} from 'react-native';

import {
  BluetoothManager,
  BluetoothTscPrinter,
} from 'react-native-bluetooth-escpos-printer';

const BluetoothManagerEmitter = new NativeEventEmitter(
  Platform.OS === 'android' ? NativeModules.BluetoothManager : undefined
);

export default function Index() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [pairedDevices, setPairedDevices] = useState<any[]>([]);
  const [foundDevices, setFoundDevices] = useState<any[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<string | null>(null);

  useEffect(() => {
    requestBluetoothPermissions().then(() => {
      checkBluetooth();
    });

    const pairedListener = BluetoothManagerEmitter.addListener(
      BluetoothManager.EVENT_DEVICE_ALREADY_PAIRED,
      (response) => {
        try {
          const parsed = JSON.parse(response?.devices || '[]');
          setPairedDevices(parsed);
        } catch (err) {
          console.error('Failed to parse paired:', err);
        }
      }
    );

    const foundListener = BluetoothManagerEmitter.addListener(
      BluetoothManager.EVENT_DEVICE_FOUND,
      (response) => {
        try {
          const device = JSON.parse(response?.devices || '{}');
          setFoundDevices((prev) => {
            const exists = prev.find((d) => d.address === device.address);
            if (exists) return prev;
            return [...prev, device];
          });
        } catch (err) {
          console.error('Failed to parse found:', err);
        }
      }
    );

    return () => {
      pairedListener.remove();
      foundListener.remove();
    };
  }, []);

  const requestBluetoothPermissions = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        ]);

        const allGranted = Object.values(granted).every(
          (result) => result === PermissionsAndroid.RESULTS.GRANTED
        );

        if (!allGranted) {
          Alert.alert('Permission Required', 'Bluetooth permissions are required for the app to function.');
        }
      } catch (err) {
        Alert.alert('Permission Error', String(err));
      }
    }
  };

  const checkBluetooth = async () => {
    try {
      const isEnabled = await BluetoothManager.isBluetoothEnabled();
      setEnabled(isEnabled);
    } catch (err) {
      Alert.alert('Error', String(err));
    }
  };

  const enableBluetooth = async () => {
    try {
      const devices = await BluetoothManager.enableBluetooth();
      const paired = devices.map((d: any) => JSON.parse(d));
      setPairedDevices(paired);
      setEnabled(true);
    } catch (err) {
      Alert.alert('Enable Bluetooth Error', String(err));
    }
  };

  const scanDevices = async () => {
    try {
      setFoundDevices([]);
      const s = await BluetoothManager.scanDevices();
      const result = JSON.parse(s);
      setPairedDevices(result.paired || []);
      setFoundDevices(result.found || []);
    } catch (err) {
      Alert.alert('Scan Error', String(err));
    }
  };

  const connectToDevice = async (address: string) => {
    try {
      await BluetoothManager.connect(address);
      setConnectedDevice(address);
      Alert.alert('Connected', `Connected to ${address}`);
    } catch (err) {
      Alert.alert('Connect Error', String(err));
    }
  };

  const printTest = async () => {
    try {
      await BluetoothTscPrinter.printLabel({
        width: 40,
        height: 30,
        gap: 2,
        direction: BluetoothTscPrinter.DIRECTION.FORWARD,
        reference: [0, 0],
        tear: BluetoothTscPrinter.TEAR.ON,
        sound: 2,
        text: [
          {
            text: 'Hello Printer!',
            x: 10,
            y: 10,
            fonttype: BluetoothTscPrinter.FONT_TYPE.FONT_1,
            rotation: 0,
            xscal: 1,
            yscal: 1,
          },
        ],
      });
      Alert.alert('Success', 'Test label sent to printer.');
    } catch (err) {
      Alert.alert('Print Error', String(err));
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Bluetooth Test</Text>

      <Text style={{ marginVertical: 10 }}>
        Bluetooth Status: {enabled ? 'Enabled' : 'Disabled'}
      </Text>

      {!enabled && (
        <Button title="Enable Bluetooth" onPress={enableBluetooth} />
      )}
      <Button title="Scan Devices" onPress={scanDevices} />

      {connectedDevice && (
        <View style={{ marginTop: 20 }}>
          <Text>Connected to: {connectedDevice}</Text>
          <Button title="Print Test" onPress={printTest} />
        </View>
      )}

      <Text style={{ marginTop: 20, fontWeight: 'bold' }}>Paired Devices</Text>
      <FlatList
        data={pairedDevices}
        keyExtractor={(item) => item.address}
        renderItem={({ item }) => (
          <Text
            onPress={() => connectToDevice(item.address)}
            style={{ padding: 5, borderBottomWidth: 1 }}
          >
            {item.name} ({item.address})
          </Text>
        )}
      />

      <Text style={{ marginTop: 20, fontWeight: 'bold' }}>Found Devices</Text>
      <FlatList
        data={foundDevices}
        keyExtractor={(item) => item.address}
        renderItem={({ item }) => (
          <Text
            onPress={() => connectToDevice(item.address)}
            style={{ padding: 5, borderBottomWidth: 1 }}
          >
            {item.name} ({item.address})
          </Text>
        )}
      />
    </View>
  );
}
