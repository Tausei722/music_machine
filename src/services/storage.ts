import AsyncStorage from '@react-native-async-storage/async-storage';

export type Project = {
  id: string;
  name: string;
  tempo: number;
  data: Record<string, Record<string, { len: number }>>;
  updatedAt: string;
};

function projectsKey(userId: string) {
  return `museroll_projects_${userId}`;
}

export async function loadProjects(userId: string): Promise<Record<string, Project>> {
  try {
    const raw = await AsyncStorage.getItem(projectsKey(userId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function saveProjects(
  userId: string,
  projects: Record<string, Project>
): Promise<void> {
  await AsyncStorage.setItem(projectsKey(userId), JSON.stringify(projects));
}

export async function saveProject(userId: string, project: Project): Promise<void> {
  const all = await loadProjects(userId);
  all[project.id] = { ...project, updatedAt: new Date().toISOString() };
  await saveProjects(userId, all);
}

export async function deleteProject(userId: string, projectId: string): Promise<void> {
  const all = await loadProjects(userId);
  delete all[projectId];
  await saveProjects(userId, all);
}

export function makeProject(name: string): Project {
  return {
    id: 'prj_' + Date.now(),
    name: name.trim() || 'Untitled Project',
    tempo: 120,
    data: { '0': {} },
    updatedAt: new Date().toISOString(),
  };
}
