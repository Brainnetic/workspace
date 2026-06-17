export interface TrainingSubModule {
  id: string;
  title: string;
  type: 'VIDEO' | 'READING' | 'QUIZ';
  duration: number; // in mins
  content?: string;
  quizQuestions?: {
    question: string;
    options: string[];
    correctAnswer: number;
  }[];
}

export interface Training {
  id: string;
  title: string;
  description: string;
  modules: TrainingSubModule[];
  createdAt: string;
  departmentScope?: string[]; // which departments this is for
}

export interface TrainingProgress {
  id: string; // userId_trainingId
  userId: string;
  trainingId: string;
  completedModules: string[];
  completed: boolean;
  completedAt?: string;
  quizScore?: number;
}
