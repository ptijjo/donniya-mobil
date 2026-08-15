process.env.EXPO_PUBLIC_API_URL = 'http://127.0.0.1:9090';
process.env.EXPO_PUBLIC_APP_ENV = 'development';
process.env.EXPO_PUBLIC_DEEP_LINK_SCHEME = 'donniya';

jest.mock('expo-secure-store', () => {
  const mem = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK: 1,
    getItemAsync: jest.fn(async (key: string) => mem.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      mem.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      mem.delete(key);
    }),
    __mem: mem,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }: { name: string }) => React.createElement(Text, null, name),
  };
});

jest.mock('expo-router', () => {
  const React = require('react');
  const push = jest.fn();
  const replace = jest.fn();
  const back = jest.fn();
  return {
    useRouter: () => ({ push, replace, back }),
    useLocalSearchParams: () => (global as { __routeParams?: Record<string, string> }).__routeParams ?? {},
    useSegments: () => [],
    usePathname: () => '/',
    Redirect: ({ href }: { href: string }) => {
      React.useEffect(() => {
        replace(href);
      }, [href]);
      return null;
    },
    Stack: Object.assign(() => null, { Screen: () => null }),
    Tabs: Object.assign(({ children }: { children: React.ReactNode }) => children, {
      Screen: () => null,
    }),
    Link: ({ children }: { children: React.ReactNode }) => children,
    __router: { push, replace, back },
  };
});

jest.mock('@shopify/flash-list', () => {
  const { FlatList } = require('react-native');
  return { FlashList: FlatList };
});

jest.mock('expo-font', () => ({
  useFonts: jest.fn(() => [true, null]),
}));

jest.mock('expo-image', () => {
  const { Image } = require('react-native');
  return { Image };
});

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return { LinearGradient: View };
});

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchImageLibraryAsync: jest.fn(async () => ({
    canceled: false,
    assets: [
      {
        uri: 'file:///avatar-test.jpg',
        mimeType: 'image/jpeg',
        fileName: 'avatar-test.jpg',
      },
    ],
  })),
}));

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg', PNG: 'png', WEBP: 'webp' },
  manipulateAsync: jest.fn(async (uri: string) => ({
    uri,
    width: 512,
    height: 512,
  })),
}));
