import { Link, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useSession } from '@/api/api-context';
import { Palette } from '@/constants/theme';

export function NavBar() {
  const { account, coachView } = useSession();
  const pathname = usePathname();
  const style = (active: boolean) => [styles.link, active && styles.active];
  return (
    <View role="navigation" style={styles.bar}>
      <Link href="/" style={style(pathname === '/')}>
        Home
      </Link>
      <Link href="/history" style={style(pathname === '/history')}>
        History
      </Link>
      {coachView ? (
        <Link href="/coach" style={style(pathname.startsWith('/coach'))}>
          Coach
        </Link>
      ) : null}
      {account?.roles.includes('admin') ? (
        <Link href="/admin" style={style(pathname.startsWith('/admin'))}>
          Admin
        </Link>
      ) : null}
      <Link href="/account" style={style(pathname === '/account')}>
        Account
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: Palette.paper,
    borderTopWidth: 1,
    borderTopColor: Palette.line,
  },
  link: { color: Palette.muted, fontSize: 15, paddingHorizontal: 18, paddingVertical: 16 },
  active: { color: Palette.green, fontWeight: '700' },
});
