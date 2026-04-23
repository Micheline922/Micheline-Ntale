export type WritingType = 'poetry' | 'slam' | 'drama';

export interface Poem {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  type: WritingType;
  createdAt: number;
  likes: number;
  isPublic: boolean;
}

export interface Workshop {
  id: string;
  title: string;
  description: string;
  hostId: string;
  participants: string[];
  activePrompt?: string;
  createdAt: number;
}

export interface EducationModule {
  id: string;
  title: string;
  content: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}
