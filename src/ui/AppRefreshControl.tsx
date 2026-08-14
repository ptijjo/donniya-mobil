import { RefreshControl, type RefreshControlProps } from 'react-native';

import { colors } from '@/theme';

type AppRefreshControlProps = Omit<
  RefreshControlProps,
  'colors' | 'tintColor' | 'progressBackgroundColor'
>;

/** Pull-to-refresh aligné thème (or sur fond carte). */
export function AppRefreshControl(props: AppRefreshControlProps) {
  return (
    <RefreshControl
      tintColor={colors.gold}
      colors={[colors.gold]}
      progressBackgroundColor={colors.card}
      {...props}
    />
  );
}
