import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Share,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { useAuth } from '../contexts/AuthContext';
import { Project, saveProject } from '../services/storage';
import { PIANO_ROLL_HTML } from '../web/pianorollHtml';

type Props = {
  project: Project;
  onBack: (updated: Project) => void;
};

export default function EditorScreen({ project, onBack }: Props) {
  const { user } = useAuth();
  const webviewRef = useRef<WebView>(null);
  const projectRef = useRef<Project>(project);
  const [loading, setLoading] = useState(true);

  const injectProject = useCallback(() => {
    const json = JSON.stringify(JSON.stringify(projectRef.current));
    webviewRef.current?.injectJavaScript(`window.loadProject(${json});true;`);
  }, []);

  const handleMessage = useCallback(
    async (e: WebViewMessageEvent) => {
      let msg: any;
      try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }

      switch (msg.type) {
        case 'ready':
          injectProject();
          break;

        case 'save': {
          const updated: Project = { ...msg.project, id: projectRef.current.id };
          projectRef.current = updated;
          if (user) await saveProject(user.id, updated).catch(() => {});
          break;
        }

        case 'back':
          onBack(projectRef.current);
          break;

        case 'exportWav':
          try {
            await Share.share({ title: msg.name + '.wav', url: msg.data });
          } catch {}
          break;

        case 'exportError':
          Alert.alert('エクスポート失敗', msg.message);
          break;
      }
    },
    [user, injectProject, onBack]
  );

  return (
    <SafeAreaView style={styles.container}>
      {loading && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      )}
      <WebView
        ref={webviewRef}
        source={{ html: PIANO_ROLL_HTML }}
        style={styles.webview}
        onMessage={handleMessage}
        onLoad={() => setLoading(false)}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        javaScriptEnabled
        scrollEnabled={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  webview: { flex: 1, backgroundColor: '#0f172a' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  loadingText: { color: '#64748b', marginTop: 12, fontSize: 14 },
});
