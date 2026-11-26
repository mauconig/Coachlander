import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { SectionHeader } from '@/components/Note';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { getActiveCoachRoutine, getClients, getTemplates } from '@/db/queries';
import { useQuery } from '@/db/useQuery';
import { color } from '@/theme/tokens';

/**
 * Rutinas tab. La biblioteca del entrenador: plantillas guardadas y la rutina
 * activa. El botón "+" de la barra inferior abre el creador o el import con IA.
 */
export default function Routines() {
  const templates = useQuery(getTemplates);
  const routine = useQuery(getActiveCoachRoutine);
  const routineClient = useQuery(
    (data) =>
      routine
        ? getClients(data).find(
            (client) => client.clerkUserId === routine.athleteId || client.id === routine.athleteId,
          ) ?? null
        : null,
    [routine?.athleteId],
  );
  const totalSets = routine?.exercises.reduce((total, exercise) => total + exercise.sets, 0) ?? 0;

  return (
    <Screen scroll gap={16}>
      <View style={styles.header}>
        <Txt variant="eyebrow">BIBLIOTECA</Txt>
        <Txt variant="h2">Rutinas creadas</Txt>
      </View>

      <View style={styles.list}>
        <SectionHeader title="TUS PLANTILLAS" trailing={`${templates.length}`} />
        {templates.map((template) => (
          <Row
            key={template.id}
            title={template.name}
            meta={template.meta}
            trailing={template.assigned ?? 'SIN ASIGNAR'}
            trailingTone={template.assigned ? color.lime : color.textFaint}
          />
        ))}
      </View>

      {routine ? (
        <Card
          tone="muted"
          padding={16}
          gap={4}
          onPress={
            routineClient
              ? () =>
                  router.push({
                    pathname: '/rutina/[id]',
                    params: {
                      id: routine.id,
                      clientId: routineClient.id,
                      weekStart: routine.weekStart,
                    },
                  })
              : undefined
          }
        >
          <Txt variant="label">RUTINA ACTIVA</Txt>
          <Txt variant="bodyStrong">{`${routine.name} · ${totalSets} series`}</Txt>
        </Card>
      ) : (
        <Card tone="muted" padding={16} gap={4}>
          <Txt variant="label">RUTINA ACTIVA</Txt>
          <Txt variant="body" tone={color.textMuted}>
            No hay una rutina activa asignada.
          </Txt>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 3 },
  list: { gap: 9 },
});
