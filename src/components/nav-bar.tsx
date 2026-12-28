import { Link, useFocusEffect, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useSession } from '@/api/api-context';
import { Palette } from '@/constants/theme';

export function NavBar() {
  const { account, coachView, waiting, refreshWaiting } = useSession();
  useFocusEffect(refreshWaiting);
  const isAdmin = account?.roles.includes('admin');
  const count = waiting > 0 ? ` (${waiting})` : '';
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
          Coach{isAdmin ? '' : count}
        </Link>
      ) : null}
      {isAdmin ? (
        <Link href="/admin" style={style(pathname.startsWith('/admin'))}>
          Admin{count}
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
  link: { color: Palette.muted, fontSize: 15, paddingHorizontal: 10, paddingVertical: 16 },
  active: { color: Palette.green, fontWeight: '700' },
});
