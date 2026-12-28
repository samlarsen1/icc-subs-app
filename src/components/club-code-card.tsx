import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { useLoad } from '@/api/api-context';
import type { ServerApi } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { Palette } from '@/constants/theme';
import { inviteMessage } from '@/lib/club-code';
import { formatWhen } from '@/lib/dates';
import { copyText, site } from '@/lib/invite';

import { Button, Card, ErrorNote, Heading, Name, Note } from './ui';

type Change = 'new' | 'cancel';

/** For admins: the code that lets families in, and sending or changing it. */
export function ClubCodeCard({ server }: { server: ServerApi }) {
  // Null when there is no code, to tell that apart from still loading.
  const load = useCallback(async () => (await server.getClubCode()) ?? null, [server]);
  const { data, error, reload } = useLoad(load);
  const [confirming, setConfirming] = useState<Change>();
  const [failure, setFailure] = useState<string>();
  const [copied, setCopied] = useState(false);

  const change = async (kind: Change) => {
    try {
      await (kind === 'new' ? server.createClubCode() : server.cancelClubCode());
      setFailure(undefined);
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
    setConfirming(undefined);
    setCopied(false);
    reload();
  };
  const copy = (message: string) => {
    copyText(message).then(
      () => setCopied(true),
      () => setFailure('Could not copy it. Select the code and copy it by hand.'),
    );
  };

  if (data === undefined) return <ErrorNote message={error} />;
  const message = data ? inviteMessage(data.code, site) : '';
  return (
    <>
      <Heading>Club code</Heading>
      <Card>
        <ErrorNote message={failure} />
        {data ? (
          <>
            <Text selectable style={styles.code}>
              {data.code}
            </Text>
            <Note>
              Anyone with this code can join straight away, so only share it with club families.
              Made {formatWhen(data.createdAt)}.
            </Note>
            <Button
              label="Share on WhatsApp"
              onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`)}
            />
            <Button
              label={copied ? 'Copied' : 'Copy the message'}
              outline
              onPress={() => copy(message)}
            />
          </>
        ) : (
          <>
            <Note>
              There is no code, so every new member needs a coach or admin to approve them.
            </Note>
            <Button label="Make a club code" onPress={() => change('new')} />
          </>
        )}
        {data && confirming ? (
          <>
            <Name>{confirming === 'new' ? 'Make a new code?' : 'Cancel this code?'}</Name>
            <Note>
              {data.code} will stop working at once, and so will links already sent. People who have
              joined stay in.
            </Note>
            <Button
              label={confirming === 'new' ? 'Yes, make a new code' : 'Yes, cancel it'}
              onPress={() => change(confirming)}
            />
            <Button label="Keep it" outline onPress={() => setConfirming(undefined)} />
          </>
        ) : null}
        {data && !confirming ? (
          <>
            <Button label="Make a new code" outline small onPress={() => setConfirming('new')} />
            <Button
              label="Cancel this code"
              outline
              small
              onPress={() => setConfirming('cancel')}
            />
          </>
        ) : null}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  code: {
    color: Palette.ink,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
  },
});
