// SONDA ADR-0044 §2 pkt 2 (KO-309), kod jednorazowy: wejście „Sonda AlarmKit” w Ustawieniach (teksty robocze, bez t(); sonda nie trafia do użytkowników).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { sondaStart, sondaStop } from '../../platforma/sonda-alarmkit';

export function PanelSondy(): React.ReactElement {
  const [wynik, ustawWynik] = useState('');
  const uruchom = (f: () => Promise<unknown>, ok: string) => () => {
    f().then(() => ustawWynik(ok), (e: unknown) => ustawWynik(`error: ${e instanceof Error ? e.message : String(e)}`));
  };
  return (
    <View testID="sonda-alarmkit" style={{ padding: 16, gap: 8 }}>
      <Text accessibilityRole="header">AlarmKit probe</Text>
      <Pressable accessibilityRole="button" onPress={uruchom(sondaStart, 'started (paused card)')}><Text>Start probe</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={uruchom(sondaStop, 'stopped')}><Text>Stop probe</Text></Pressable>
      {wynik ? <Text>{wynik}</Text> : null}
    </View>
  );
}
