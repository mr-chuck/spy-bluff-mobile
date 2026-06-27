import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
  return (
    <>
      <StatusBar style="dark" backgroundColor="#f1e8d2" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#f1e8d2' },
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}
