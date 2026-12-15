import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { apiGet } from '../api';
import { useAuth } from '../AuthContext';
import { STATUS_LABELS, TYPE_LABELS } from '../labels';
import { COLORS, shared } from '../styles';

/* The tickets of the project chosen in ProjectsScreen (GET /api/projects/{id}/tickets). The
   project arrives in `route.params`; the back arrow comes with the stack. Read only. */
export function TicketsScreen({ route }) {
  const { projectId } = route.params;
  const { session, logout } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet(`/api/projects/${projectId}/tickets`, session.token)
      .then(setTickets)
      .catch(err => {
        if (err.sessionExpired) {
          logout();
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [projectId, session.token, logout]);

  if (loading) {
    return (
      <View style={shared.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error !== '') {
    return (
      <View style={shared.center}>
        <Text style={shared.error}>{error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={shared.screen}
      data={tickets}
      keyExtractor={ticket => String(ticket.id)}
      renderItem={({ item }) => (
        <View style={shared.row}>
          <View style={styles.top}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.status}>{STATUS_LABELS[item.status] ?? item.status}</Text>
          </View>
          <Text style={shared.title}>{item.title}</Text>
          <Text style={shared.detail}>{TYPE_LABELS[item.type]}</Text>
        </View>
      )}
      ListEmptyComponent={
        <View style={shared.center}>
          <Text style={shared.message}>Este proyecto no tiene tickets.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  code: {
    color: COLORS.labelSecondary,
    fontSize: 13,
    fontFamily: 'Menlo',
  },
  status: {
    color: COLORS.labelSecondary,
    backgroundColor: COLORS.fill,
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
});
