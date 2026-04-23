import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { deleteProject, loadProjects, makeProject, Project, saveProject } from '../services/storage';

type Props = { onOpenProject: (project: Project) => void };

export default function HomeScreen({ onOpenProject }: Props) {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Record<string, Project>>({});
  const [name, setName] = useState('');

  const refresh = useCallback(async () => {
    if (!user) return;
    const p = await loadProjects(user.id);
    setProjects(p);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const handleCreate = async () => {
    if (!user) return;
    const p = makeProject(name.trim() || 'Untitled Project');
    await saveProject(user.id, p);
    setName('');
    await refresh();
    onOpenProject(p);
  };

  const handleDelete = (id: string) => {
    Alert.alert('削除', 'このプロジェクトを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除', style: 'destructive',
        onPress: async () => {
          if (!user) return;
          await deleteProject(user.id, id);
          refresh();
        },
      },
    ]);
  };

  const sortedProjects = Object.values(projects).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>Muse Roll</Text>
          <Text style={styles.appSub}>PIANO ROLL STUDIO</Text>
        </View>
        <Pressable onPress={() => Alert.alert(
          user?.displayName ?? 'アカウント',
          user?.email,
          [
            { text: 'キャンセル', style: 'cancel' },
            { text: 'ログアウト', style: 'destructive', onPress: logout },
          ]
        )}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.[0]?.toUpperCase() ?? '?'}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* New project input */}
      <View style={styles.newRow}>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          onSubmitEditing={handleCreate}
          placeholder="プロジェクト名..."
          placeholderTextColor="#475569"
          returnKeyType="done"
        />
        <Pressable style={({ pressed }) => [styles.createBtn, pressed && styles.pressed]} onPress={handleCreate}>
          <Text style={styles.createBtnText}>+ 作成</Text>
        </Pressable>
      </View>

      {/* Project list */}
      {sortedProjects.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🎹</Text>
          <Text style={styles.emptyText}>プロジェクトがありません{'\n'}上から新規作成してください</Text>
        </View>
      ) : (
        <FlatList
          data={sortedProjects}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => onOpenProject(item)}
            >
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardMeta}>
                  BPM: {item.tempo}  ·  {Object.keys(item.data).length} 小節
                </Text>
              </View>
              <Pressable
                onPress={() => handleDelete(item.id)}
                hitSlop={8}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteBtnText}>削除</Text>
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  appTitle: { fontSize: 26, fontWeight: '900', color: '#f8fafc', letterSpacing: -1 },
  appSub: { fontSize: 10, color: '#475569', letterSpacing: 2 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: 'white', fontWeight: '700', fontSize: 16 },
  newRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 16 },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#f1f5f9',
  },
  createBtn: {
    height: 44,
    paddingHorizontal: 16,
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  createBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
  list: { paddingHorizontal: 20, paddingBottom: 32 },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardPressed: { opacity: 0.85 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 17, fontWeight: '700', color: '#f1f5f9' },
  cardMeta: { fontSize: 12, color: '#64748b', marginTop: 3 },
  deleteBtn: {
    backgroundColor: '#450a0a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deleteBtnText: { color: '#f87171', fontWeight: '700', fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#475569', fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
