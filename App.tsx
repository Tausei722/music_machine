import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import EditorScreen from './src/screens/EditorScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import SplashScreen from './src/screens/SplashScreen';
import { Project } from './src/services/storage';

type Screen = 'splash' | 'login' | 'signup' | 'home' | 'editor';

function AppNavigator() {
  const { user, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>('splash');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);

  // SplashScreen: always shown first, then auto-navigate
  if (screen === 'splash') {
    return (
      <SplashScreen
        onDone={() => setScreen(loading || user ? (user ? 'home' : 'login') : 'login')}
      />
    );
  }

  // Auth check after splash
  if (loading) {
    return <SplashScreen onDone={() => {}} />;
  }

  if (!user) {
    if (screen === 'signup') {
      return <SignupScreen onGoLogin={() => setScreen('login')} />;
    }
    return <LoginScreen onGoSignup={() => setScreen('signup')} />;
  }

  if (screen === 'editor' && currentProject) {
    return (
      <EditorScreen
        project={currentProject}
        onBack={(updated) => {
          setCurrentProject(updated);
          setScreen('home');
        }}
      />
    );
  }

  return (
    <HomeScreen
      onOpenProject={(p) => {
        setCurrentProject(p);
        setScreen('editor');
      }}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </AuthProvider>
  );
}
