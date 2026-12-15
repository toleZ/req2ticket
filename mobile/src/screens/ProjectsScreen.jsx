import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';

import { apiGet } from '../api';
import { useAuth } from '../AuthContext';
import { ROLE_LABELS } from '../labels';
import { shared } from '../styles';

/* My projects (GET /api/projects). Tapping one opens its tickets, passing the project as route
   params: TicketsScreen reads the id to load them, and App.jsx the name for the title. */
export function ProjectsScreen({ navigation }) {
  const { session, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/api/projects', session.token)
      .then(setProjects)
      .catch(err => {
        if (err.sessionExpired) {
          logout();
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [session.token, logout]);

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
      data={projects}
      keyExtractor={project => String(project.id)}
      renderItem={({ item }) => (
        <Pressable
          style={shared.row}
          onPress={() => navigation.navigate('Tickets', { projectId: item.id, projectName: item.name })}
        >
          <Text style={shared.title}>{item.name}</Text>
          <Text style={shared.detail}>
            {item.key} · {ROLE_LABELS[item.myRole] ?? 'SuperAdmin'}
          </Text>
        </Pressable>
      )}
      ListEmptyComponent={
        <View style={shared.center}>
          <Text style={shared.message}>No tenés proyectos.</Text>
        </View>
      }
    />
  );
}
