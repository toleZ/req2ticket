import { Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthProvider, useAuth } from './src/AuthContext';
import { LoginScreen } from './src/screens/LoginScreen';
import { ProjectsScreen } from './src/screens/ProjectsScreen';
import { TicketsScreen } from './src/screens/TicketsScreen';

/* MOB-1: three screens in a stack, read only, against the API that already exists. */
const Stack = createNativeStackNavigator();

function LogoutButton() {
  const { logout } = useAuth();
  return <Button title="Salir" onPress={logout} />;
}

const projectsOptions = {
  title: 'Proyectos',
  headerRight: () => <LogoutButton />,
};

/* The screens depend on the session: logged out there is only the Login; logged in, the projects
   and their tickets. When the session changes React Navigation swaps them by itself, so logging in
   or out never navigates by hand (and a session that expires brings the Login back). */
function Screens() {
  const { session } = useAuth();

  return (
    <Stack.Navigator>
      {session ? (
        <>
          <Stack.Screen name="Projects" component={ProjectsScreen} options={projectsOptions} />
          <Stack.Screen
            name="Tickets"
            component={TicketsScreen}
            options={({ route }) => ({ title: route.params.projectName })}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Iniciar sesión' }} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Screens />
      </NavigationContainer>
    </AuthProvider>
  );
}
