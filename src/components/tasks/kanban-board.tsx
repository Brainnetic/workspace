"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/auth-context';
import { Task } from '@/types/task.types';
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc, query, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';
import { logActivityNotification } from '@/lib/activity';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Calendar, 
  User, 
  AlertCircle,
  Tag,
  Search,
  Sparkles,
  MessageSquare,
  Paperclip,
  CheckSquare,
  Clock,
  X,
  SlidersHorizontal,
  ChevronDown,
  Activity,
  Send,
  Smile,
  Info,
  Check,
  Filter,
  Eye,
  UserCheck,
  TrendingUp,
  Download,
  AlertTriangle,
  FolderDot
} from 'lucide-react';

export interface AdvancedTask extends Task {
  tags?: string[];
  attachments?: { name: string; url: string; type: string; size: string }[];
  comments?: { 
    id: string; 
    userId: string; 
    userName: string; 
    userPhoto?: string; 
    text: string; 
    createdAt: string; 
    reactions?: { emoji: string; users: string[] }[];
  }[];
  activities?: { 
    id: string; 
    userId: string; 
    userName: string; 
    text: string; 
    createdAt: string; 
  }[];
  watchers?: { userId: string; userName: string }[];
  checklists?: { id: string; text: string; done: boolean }[];
  sprint?: string;
  department?: string;
  relatedTasks?: { id: string; relationType: 'blocks' | 'blocked_by' | 'depends_on' | 'relates'; title: string }[];
}

interface MemberOption {
  id: string;
  name: string;
  email: string;
  roleAndDept: string;
}

const STATIC_MEMBERS: MemberOption[] = [
  { id: 'static-1', name: 'Alex Mercer', email: 'alex.mercer@cyberbuds.in', roleAndDept: 'Intern - Software Engineering' },
  { id: 'static-2', name: 'John Doe', email: 'john.doe@cyberbuds.in', roleAndDept: 'Developer - Cloud Cloud & SRE' },
  { id: 'static-3', name: 'Emily Stone', email: 'emily.stone@cyberbuds.in', roleAndDept: 'Designer - Product Brand UX' },
  { id: 'static-4', name: 'Sarah Connor', email: 'sarah.connor@cyberbuds.in', roleAndDept: 'Manager - Human Resources' },
  { id: 'static-5', name: 'Kabir Malhotra', email: 'kabir.malhotra@cyberbuds.in', roleAndDept: 'Associate DevOps Engineer Intern' },
  { id: 'static-6', name: 'Ananya Roy', email: 'ananya.roy@cyberbuds.in', roleAndDept: 'Full-Stack Developer Intern' },
  { id: 'static-7', name: 'Rohan Deshmukh', email: 'rohan.deshmukh@cyberbuds.in', roleAndDept: 'Senior Software Engineer Intern' }
];

export const KanbanBoard: React.FC = () => {
  const { profile, isDemo } = useAuth();
  const [tasks, setTasks] = useState<AdvancedTask[]>([]);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');

  // Drawer / Selection state
  const [selectedTask, setSelectedTask] = useState<AdvancedTask | null>(null);
  
  // Custom states
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newSprint, setNewSprint] = useState('Sprint 3');
  const [newDept, setNewDept] = useState('Engineering');
  const [newTagsStr, setNewTagsStr] = useState('');
  const [draftMode, setDraftMode] = useState(false);

  // New Comments / Attachments
  const [commentText, setCommentText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  
  const [dbMembers, setDbMembers] = useState<MemberOption[]>([]);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const memberSearchRef = useRef<HTMLDivElement>(null);
  
  // Drag indicators
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  // Attachments drag state
  const [isDragAttachmentsOver, setIsDragAttachmentsOver] = useState(false);
  const [localAttachedFiles, setLocalAttachedFiles] = useState<{ id: string; name: string; url: string; type: string; size: string }[]>([]);

  // Emoji options for comments reactions
  const EMOJIS = ['👍', '❤️', '🚀', '🔥', '👏', '👀', '💡'];

  // Fallback demo tasks
  const defaultFullTasks: AdvancedTask[] = [
    {
      id: 'task-1',
      title: 'Initialize Next.js Boilerplate Boilerplate',
      description: 'Setup routing folders, elegant layout templates, global postcss scripts and base workspace dependencies.',
      status: 'DONE',
      priority: 'HIGH',
      assignedTo: 'static-1',
      assignedToName: 'Alex Mercer',
      createdBy: 'static-4',
      createdByName: 'Sarah Connor',
      dueDate: '2026-06-05',
      createdAt: '2026-05-25',
      tags: ['Frontend', 'Next.js'],
      sprint: 'Sprint 1',
      department: 'Engineering',
      checklists: [
        { id: 'chk-1', text: 'Initialize folder structure', done: true },
        { id: 'chk-2', text: 'Configure tailwind components', done: true },
        { id: 'chk-3', text: 'Set up ESLint clean validation', done: true }
      ],
      attachments: [
        { name: 'architecture_diagram.pdf', url: '#', type: 'PDF Document', size: '1.2 MB' }
      ],
      comments: [
        { id: 'c-1', userId: 'static-4', userName: 'Sarah Connor', text: 'Great progress Alex, looks ready for live rollout.', createdAt: '2026-05-25T14:30:00Z', reactions: [{ emoji: '👍', users: ['static-1'] }] }
      ],
      activities: [
        { id: 'a-1', userId: 'static-4', userName: 'Sarah Connor', text: 'Created the task', createdAt: '2026-05-25T10:00:00Z' },
        { id: 'a-2', userId: 'static-1', userName: 'Alex Mercer', text: 'Started code review integration', createdAt: '2026-05-25T11:00:00Z' },
        { id: 'a-3', userId: 'static-1', userName: 'Alex Mercer', text: 'Completed checklist targets', createdAt: '2026-06-05T16:00:00Z' }
      ]
    },
    {
      id: 'task-2',
      title: 'Audit Firebase Firestore Rules',
      description: 'Review relational rules structures, isValidId helper calls, affectedKeys diff maps, and ESLint configs to block leaks.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assignedTo: 'static-2',
      assignedToName: 'John Doe',
      createdBy: 'static-4',
      createdByName: 'Sarah Connor',
      dueDate: '2026-06-12',
      createdAt: '2026-05-26',
      tags: ['Cloud', 'Security'],
      sprint: 'Sprint 2',
      department: 'Infrastructure',
      checklists: [
        { id: 'chk-4', text: 'Audit admin user boundaries', done: true },
        { id: 'chk-5', text: 'Run dynamic Red Team scenarios', done: false }
      ],
      attachments: [
        { name: 'Fortress_Rules_Outline.txt', url: '#', type: 'Plain Text', size: '14 KB' }
      ],
      comments: [
        { id: 'c-2', userId: 'static-2', userName: 'John Doe', text: 'I completed checking the query list modifiers. Ready for review.', createdAt: '2026-05-26T15:20:00Z' }
      ],
      activities: [
        { id: 'a-4', userId: 'static-4', userName: 'Sarah Connor', text: 'Created task and designated John', createdAt: '2026-05-26T10:15:00Z' },
        { id: 'a-5', userId: 'static-2', userName: 'John Doe', text: 'Linked fortress rule draft', createdAt: '2026-05-26T14:00:00Z' }
      ]
    },
    {
      id: 'task-3',
      title: 'Write Jest Unit Rigs Framework',
      description: 'Create test triggers validating mock clock-in profiles and certification hashes securely.',
      status: 'TODO',
      priority: 'LOW',
      assignedTo: 'static-1',
      assignedToName: 'Alex Mercer',
      createdBy: 'static-4',
      createdByName: 'Sarah Connor',
      dueDate: '2026-06-18',
      createdAt: '2026-05-27',
      tags: ['Testing'],
      sprint: 'Sprint 3',
      department: 'Engineering',
      checklists: [
        { id: 'chk-6', text: 'Setup Jest and testing library', done: false },
        { id: 'chk-7', text: 'Draft profile mock specs', done: false }
      ],
      attachments: [],
      comments: [],
      activities: [
        { id: 'a-6', userId: 'static-4', userName: 'Sarah Connor', text: 'Created low priority backlog unit ticket', createdAt: '2026-05-27T09:00:00Z' }
      ]
    },
    {
      id: 'task-4',
      title: 'Optimize Tailwind CSS Style Bundles',
      description: 'Refactor system margins, spacing variables, and eliminate design noise for premium interface response.',
      status: 'REVIEW',
      priority: 'MEDIUM',
      assignedTo: 'static-3',
      assignedToName: 'Emily Stone',
      createdBy: 'static-4',
      createdByName: 'Sarah Connor',
      dueDate: '2026-06-08',
      createdAt: '2026-05-25',
      tags: ['UI UX', 'Optimization'],
      sprint: 'Sprint 2',
      department: 'Design Studio',
      checklists: [
        { id: 'chk-8', text: 'Scan mobile spacing layouts', done: true },
        { id: 'chk-9', text: 'Clean legacy custom color configs', done: true }
      ],
      attachments: [],
      comments: [
        { id: 'c-3', userId: 'static-3', userName: 'Emily Stone', text: 'Drafted glassmorphism specs for standard elements.', createdAt: '2026-05-25T16:40:00Z' }
      ],
      activities: [
        { id: 'a-7', userId: 'static-4', userName: 'Sarah Connor', text: 'Created UI cleanup sprint ticket', createdAt: '2026-05-25T11:15:00Z' }
      ]
    }
  ];

  // 1. Listen to users & onboardings to gather live assignees
  useEffect(() => {
    if (isDemo || !profile) return;

    try {
      const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        const uList: MemberOption[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          uList.push({
            id: docSnap.id,
            name: data.displayName || 'Unnamed User',
            email: data.email || '',
            roleAndDept: `${data.role || 'Member'} - ${data.department || 'General'}`
          });
        });
        setDbMembers(prev => {
          const combined = [...uList, ...prev];
          return combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
        });
      }, (err) => {
        console.error("Error reading users dynamically: ", err);
      });

      const unsubOnboardings = onSnapshot(collection(db, 'onboardings'), (snapshot) => {
        const oList: MemberOption[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const role = data.offer?.offeredRole || data.forms?.previousDesignation || 'Intern / Associate';
          const dept = data.forms?.department || 'Operations';
          oList.push({
            id: docSnap.id,
            name: data.fullName || 'Unnamed Intern',
            email: data.email || '',
            roleAndDept: `Intern - ${role} (${dept})`
          });
        });
        setDbMembers(prev => {
          const combined = [...prev, ...oList];
          return combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
        });
      }, (err) => {
        console.error("Error reading onboardings dynamically: ", err);
      });

      return () => {
        unsubUsers();
        unsubOnboardings();
      };
    } catch (e) {
      console.error(e);
    }
  }, [profile, isDemo]);

  // Click outside listener for members search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (memberSearchRef.current && !memberSearchRef.current.contains(event.target as Node)) {
        setShowMemberDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getFilteredMembers = () => {
    const all = [...dbMembers];
    STATIC_MEMBERS.forEach(sm => {
      if (!all.some(m => m.name.toLowerCase() === sm.name.toLowerCase() || m.email.toLowerCase() === sm.email.toLowerCase())) {
        all.push(sm);
      }
    });

    if (!memberSearchQuery) return all;

    return all.filter(m => 
      m.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      m.roleAndDept.toLowerCase().includes(memberSearchQuery.toLowerCase())
    );
  };

  // 2. Fetch/Load core tasks from Firestore (or LocalStorage)
  useEffect(() => {
    if (isDemo || !profile) {
      const savedTasks = localStorage.getItem('local_tasks');
      if (savedTasks) {
        try {
          setTasks(JSON.parse(savedTasks));
        } catch (e) {
          setTasks(defaultFullTasks);
        }
      } else {
        localStorage.setItem('local_tasks', JSON.stringify(defaultFullTasks));
        setTasks(defaultFullTasks);
      }
      return;
    }

    try {
      const q = query(collection(db, 'tasks'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: AdvancedTask[] = [];
        snapshot.forEach((snap) => {
          list.push({ id: snap.id, ...snap.data() } as AdvancedTask);
        });

        if (list.length === 0) {
          // prefill Firestore with defaults if empty
          defaultFullTasks.forEach(async (dm) => {
            try {
              await setDoc(doc(db, 'tasks', dm.id), {
                title: dm.title,
                description: dm.description,
                status: dm.status,
                priority: dm.priority,
                assignedTo: dm.assignedTo,
                assignedToName: dm.assignedToName,
                createdBy: dm.createdBy,
                createdByName: dm.createdByName,
                dueDate: dm.dueDate,
                createdAt: dm.createdAt,
                tags: dm.tags || [],
                sprint: dm.sprint || 'Sprint 1',
                department: dm.department || 'Engineering',
                checklists: dm.checklists || [],
                comments: dm.comments || [],
                attachments: dm.attachments || [],
                activities: dm.activities || []
              });
            } catch (err) {
              console.error("Firestore prefill error: ", err);
            }
          });
          setTasks(defaultFullTasks);
        } else {
          setTasks(list);
        }
      }, (error) => {
        console.error("Firestore onSnapshot error, falling back to local: ", error);
        setTasks(defaultFullTasks);
      });

      return () => unsubscribe();
    } catch (e) {
      console.error(e);
      setTasks(defaultFullTasks);
    }
  }, [profile, isDemo]);

  // Handle live updates for dynamic selection in details drawer
  useEffect(() => {
    if (selectedTask) {
      const current = tasks.find(t => t.id === selectedTask.id);
      if (current) {
        setSelectedTask(current);
      }
    }
  }, [tasks, selectedTask]);

  const saveTasksState = async (updatedList: AdvancedTask[]) => {
    setTasks(updatedList);
    if (isDemo) {
      localStorage.setItem('local_tasks', JSON.stringify(updatedList));
    }
  };

  // Create task payload
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newTitle.trim()) return;

    const payloadTags = newTagsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const newTaskPayload: Omit<AdvancedTask, 'id'> = {
      title: newTitle,
      description: newDesc,
      status: draftMode ? 'TODO' : 'TODO',
      priority: newPriority,
      assignedTo: selectedMemberId || 'static-1',
      assignedToName: newAssignee || memberSearchQuery || 'Alex Mercer',
      createdBy: profile.uid,
      createdByName: profile.displayName || 'Manager Office',
      dueDate: newDueDate || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0],
      tags: payloadTags.length > 0 ? payloadTags : ['General'],
      sprint: newSprint,
      department: newDept,
      checklists: [
        { id: `c-${Date.now()}-1`, text: 'Initial scoping and review', done: false },
        { id: `c-${Date.now()}-2`, text: 'Code integration testing', done: false }
      ],
      attachments: localAttachedFiles.length > 0 ? localAttachedFiles : [],
      comments: [],
      activities: [
        {
          id: `act-${Date.now()}`,
          userId: profile.uid,
          userName: profile.displayName || 'Manager Office',
          text: `Launched task "${newTitle}"`,
          createdAt: new Date().toISOString()
        }
      ]
    };

    if (isDemo) {
      const newId = `task_${Date.now()}`;
      const createdObj: AdvancedTask = { id: newId, ...newTaskPayload };
      const newList = [...tasks, createdObj];
      saveTasksState(newList);

      await logActivityNotification(
        'Task Initiated',
        `Task "${newTitle}" registered in backlog by ${profile.displayName}.`,
        'TASK',
        createdObj.assignedTo || 'global',
        true
      );
    } else {
      const path = 'tasks';
      try {
        const docRef = await addDoc(collection(db, 'tasks'), newTaskPayload);
        await logActivityNotification(
          'Task Initiated',
          `Task "${newTitle}" registered in backlog of ${newSprint} by ${profile.displayName}.`,
          'TASK',
          newTaskPayload.assignedTo || 'global',
          false
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    // reset
    setNewTitle('');
    setNewDesc('');
    setNewPriority('MEDIUM');
    setNewDueDate('');
    setNewTagsStr('');
    setMemberSearchQuery('');
    setSelectedMemberId(null);
    setNewAssignee('');
    setLocalAttachedFiles([]);
    setDraftMode(false);
    setShowModal(false);
  };

  // Status transitions
  const handleUpdateStatus = async (taskId: string, newStatus: Task['status']) => {
    const taskObj = tasks.find(t => t.id === taskId);
    if (!taskObj || !profile) return;

    const activityText = `Moved task standard state from ${taskObj.status} to ${newStatus}`;
    const newAct = {
      id: `act-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'System User',
      text: activityText,
      createdAt: new Date().toISOString()
    };

    const updatedTasks = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: newStatus,
          activities: [...(t.activities || []), newAct]
        };
      }
      return t;
    });

    await saveTasksState(updatedTasks);

    if (!isDemo) {
      const path = `tasks/${taskId}`;
      try {
        await updateDoc(doc(db, 'tasks', taskId), {
          status: newStatus,
          activities: [...(taskObj.activities || []), newAct]
        });
        await logActivityNotification(
          'State Alignment Logged',
          `Task "${taskObj.title}" moved to ${newStatus}.`,
          'TASK',
          taskObj.assignedTo || 'global',
          false
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Drag N Drop implementations
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = async (e: React.DragEvent, targetCol: Task['status']) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== targetCol) {
        await handleUpdateStatus(taskId, targetCol);
      }
    }
  };

  // Delete task
  const handleDeleteTaskObj = async (taskId: string) => {
    if (!profile) return;
    
    // Only Admin / Manager can delete tasks
    if (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') {
      alert("Unauthorized permissions. Admins and managers only.");
      return;
    }

    const taskObj = tasks.find(t => t.id === taskId);
    if (!taskObj) return;

    if (window.confirm(`Are you sure you want to delete "${taskObj.title}" permanently?`)) {
      if (selectedTask?.id === taskId) {
        setSelectedTask(null);
      }

      const remainder = tasks.filter(t => t.id !== taskId);
      await saveTasksState(remainder);

      if (!isDemo) {
        const path = `tasks/${taskId}`;
        try {
          await deleteDoc(doc(db, 'tasks', taskId));
          await logActivityNotification(
            'Task Cancelled',
            `Admins deleted task ID: ${taskId}`,
            'TASK',
            'global',
            false
          );
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, path);
        }
      }
    }
  };

  // Add Comment inside Active Drawer
  const handleAddComment = async () => {
    if (!selectedTask || !commentText.trim() || !profile) return;

    const newComment = {
      id: `comment-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'Authorized Member',
      userPhoto: `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.displayName}`,
      text: commentText,
      createdAt: new Date().toISOString(),
      reactions: []
    };

    const newAct = {
      id: `act-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'System User',
      text: `Added comments discussion: "${commentText.substring(0, 40)}${commentText.length > 40 ? '...' : ''}"`,
      createdAt: new Date().toISOString()
    };

    const targetId = selectedTask.id;
    const currentTaskObj = tasks.find(t => t.id === targetId);
    if (!currentTaskObj) return;

    const updatedTasks = tasks.map(t => {
      if (t.id === targetId) {
        return {
          ...t,
          comments: [...(t.comments || []), newComment],
          activities: [...(t.activities || []), newAct]
        };
      }
      return t;
    });

    await saveTasksState(updatedTasks);
    setCommentText('');
    setShowEmojiPicker(false);

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), {
          comments: [...(currentTaskObj.comments || []), newComment],
          activities: [...(currentTaskObj.activities || []), newAct]
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Reaction to Comments
  const handleCommentReaction = async (commentId: string, emojiStr: string) => {
    if (!selectedTask || !profile) return;
    const targetId = selectedTask.id;
    const taskObj = tasks.find(t => t.id === targetId);
    if (!taskObj) return;

    const updatedComments = (taskObj.comments || []).map(comm => {
      if (comm.id === commentId) {
        const existingReactions = comm.reactions || [];
        const matchIndex = existingReactions.findIndex(r => r.emoji === emojiStr);
        
        let newReacs = [...existingReactions];
        if (matchIndex >= 0) {
          const rx = newReacs[matchIndex];
          if (rx.users.includes(profile.uid)) {
            // Toggle off
            const filteredUsers = rx.users.filter(u => u !== profile.uid);
            if (filteredUsers.length === 0) {
              newReacs = newReacs.filter(r => r.emoji !== emojiStr);
            } else {
              newReacs[matchIndex] = { ...rx, users: filteredUsers };
            }
          } else {
            newReacs[matchIndex] = { ...rx, users: [...rx.users, profile.uid] };
          }
        } else {
          newReacs.push({ emoji: emojiStr, users: [profile.uid] });
        }
        return { ...comm, reactions: newReacs };
      }
      return comm;
    });

    const updatedTasks = tasks.map(t => t.id === targetId ? { ...t, comments: updatedComments } : t);
    await saveTasksState(updatedTasks);

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), { comments: updatedComments });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Toggle Checklist Item
  const handleToggleChecklist = async (itemId: string, currentVal: boolean) => {
    if (!selectedTask || !profile) return;
    const targetId = selectedTask.id;
    const taskObj = tasks.find(t => t.id === targetId);
    if (!taskObj) return;

    const nextChk = (taskObj.checklists || []).map(item => {
      if (item.id === itemId) {
        return { ...item, done: !currentVal };
      }
      return item;
    });

    const checklistItemText = taskObj.checklists?.find(i => i.id === itemId)?.text || 'Checklist item';
    const newAct = {
      id: `act-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'System User',
      text: `${!currentVal ? 'Checked' : 'Unchecked'} checklist line: "${checklistItemText}"`,
      createdAt: new Date().toISOString()
    };

    const updatedTasks = tasks.map(t => {
      if (t.id === targetId) {
        return {
          ...t,
          checklists: nextChk,
          activities: [...(t.activities || []), newAct]
        };
      }
      return t;
    });

    await saveTasksState(updatedTasks);

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), {
          checklists: nextChk,
          activities: [...(taskObj.activities || []), newAct]
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Watchers toggle check
  const handleToggleWatcher = async () => {
    if (!selectedTask || !profile) return;
    const targetId = selectedTask.id;
    const taskObj = tasks.find(t => t.id === targetId);
    if (!taskObj) return;

    const watchersList = taskObj.watchers || [];
    const isWatching = watchersList.some(w => w.userId === profile.uid);

    let nextWatchers = [...watchersList];
    if (isWatching) {
      nextWatchers = nextWatchers.filter(w => w.userId !== profile.uid);
    } else {
      nextWatchers.push({ userId: profile.uid, userName: profile.displayName || 'Me' });
    }

    const updatedTasks = tasks.map(t => {
      if (t.id === targetId) {
        return { ...t, watchers: nextWatchers };
      }
      return t;
    });

    await saveTasksState(updatedTasks);

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), { watchers: nextWatchers });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Add Dynamic Checklist Item in drawer
  const [newChecklistText, setNewChecklistText] = useState('');
  const handleAddChecklistLine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !newChecklistText.trim() || !profile) return;
    const targetId = selectedTask.id;
    const taskObj = tasks.find(t => t.id === targetId);
    if (!taskObj) return;

    const newItem = {
      id: `chk-${Date.now()}`,
      text: newChecklistText.trim(),
      done: false
    };

    const nextChk = [...(taskObj.checklists || []), newItem];
    const newAct = {
      id: `act-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'System User',
      text: `Added checklist task: "${newChecklistText.trim()}"`,
      createdAt: new Date().toISOString()
    };

    const updatedTasks = tasks.map(t => {
      if (t.id === targetId) {
        return {
          ...t,
          checklists: nextChk,
          activities: [...(t.activities || []), newAct]
        };
      }
      return t;
    });

    await saveTasksState(updatedTasks);
    setNewChecklistText('');

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), {
          checklists: nextChk,
          activities: [...(taskObj.activities || []), newAct]
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Quick Inline change Status/Priority in Drawer
  const handleInlineStatusChange = async (newVal: Task['status']) => {
    if (!selectedTask) return;
    await handleUpdateStatus(selectedTask.id, newVal);
  };

  const handleInlinePriorityChange = async (newVal: AdvancedTask['priority']) => {
    if (!selectedTask || !profile) return;
    const targetId = selectedTask.id;
    const taskObj = tasks.find(t => t.id === targetId);
    if (!taskObj) return;

    const activityText = `Altered priority ranking from ${taskObj.priority} to ${newVal}`;
    const newAct = {
      id: `act-${Date.now()}`,
      userId: profile.uid,
      userName: profile.displayName || 'System User',
      text: activityText,
      createdAt: new Date().toISOString()
    };

    const updatedTasks = tasks.map(t => {
      if (t.id === targetId) {
        return {
          ...t,
          priority: newVal,
          activities: [...(t.activities || []), newAct]
        };
      }
      return t;
    });

    await saveTasksState(updatedTasks);

    if (!isDemo) {
      const path = `tasks/${targetId}`;
      try {
        await updateDoc(doc(db, 'tasks', targetId), {
          priority: newVal,
          activities: [...(taskObj.activities || []), newAct]
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  // Drag-and-drop Attachment Mock upload
  const handleAttachmentUpload = (filesList: FileList) => {
    const arrayFiles: { id: string; name: string; url: string; type: string; size: string }[] = [];
    for (let i = 0; i < filesList.length; i++) {
      const f = filesList[i];
      const mockSize = f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.round(f.size / 1024)} KB`;
      arrayFiles.push({
        id: `att-${Date.now()}-${i}`,
        name: f.name,
        url: '#', // standard internal fallback link
        type: f.type || 'Binary Archive',
        size: mockSize
      });
    }

    if (showModal) {
      setLocalAttachedFiles(prev => [...prev, ...arrayFiles]);
    } else if (selectedTask && profile) {
      const targetId = selectedTask.id;
      const taskObj = tasks.find(t => t.id === targetId);
      if (!taskObj) return;

      const nextAtt = [...(taskObj.attachments || []), ...arrayFiles];
      const newAct = {
        id: `act-${Date.now()}`,
        userId: profile.uid,
        userName: profile.displayName || 'Computer System',
        text: `Uploaded attachment files: ${arrayFiles.map(a => a.name).join(', ')}`,
        createdAt: new Date().toISOString()
      };

      const updatedTasks = tasks.map(t => {
        if (t.id === targetId) {
          return {
            ...t,
            attachments: nextAtt,
            activities: [...(t.activities || []), newAct]
          };
        }
        return t;
      });

      saveTasksState(updatedTasks);

      if (!isDemo) {
        const path = `tasks/${targetId}`;
        updateDoc(doc(db, 'tasks', targetId), {
          attachments: nextAtt,
          activities: [...(taskObj.activities || []), newAct]
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, path));
      }
    }
  };

  // Main filters formula
  const getFilteredTasks = () => {
    return tasks.filter(task => {
      // 1. Search Query filter (matches Title, Description, or Tags)
      const matchesSearch = 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      // 2. Priority filter
      const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;

      // 3. Assignee filter
      let matchesAssignee = true;
      if (assigneeFilter !== 'ALL') {
        matchesAssignee = task.assignedTo === assigneeFilter || task.assignedToName === assigneeFilter;
      }

      return matchesSearch && matchesPriority && matchesAssignee;
    });
  };

  // Auto-complete trigger of Mentions in discussion
  const handleCommentChangeRaw = (textVal: string) => {
    setCommentText(textVal);
    if (textVal.endsWith('@')) {
      setShowMentions(true);
    } else if (!textVal.includes('@') || textVal.endsWith(' ')) {
      setShowMentions(false);
    }
  };

  const handleApplySnippet = (snippet: string) => {
    setCommentText(prev => prev + snippet);
  };

  const handleSelectMentionUser = (name: string) => {
    setCommentText(prev => {
      const idx = prev.lastIndexOf('@');
      if (idx !== -1) {
        return prev.substring(0, idx) + `@${name} `;
      }
      return prev + `@${name} `;
    });
    setShowMentions(false);
  };

  if (!profile) return null;

  const currentFilteredList = getFilteredTasks();

  return (
    <div className="space-y-6">
      
      {/* 2. Glassmorphic Dashboard Header */}
      <div className="relative rounded-2xl border border-slate-200/60 bg-white/65 p-6 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-900/65 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <FolderDot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
                  Task Command Orchestrator
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Agile workspace delivery. Use the click triggers or drag and drop files & items seamlessly.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto">
            {/* Create task triggers for ADMIN, MANAGER */}
            {(profile.role === 'ADMIN' || profile.role === 'MANAGER') && (
              <button
                onClick={() => {
                  setMemberSearchQuery('');
                  setSelectedMemberId(null);
                  setNewAssignee('');
                  setLocalAttachedFiles([]);
                  setShowModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xl shadow-blue-500/10 hover:bg-blue-700 transition"
                id="open-create-task-modal-btn"
              >
                <Plus className="h-4 w-4" />
                <span>Create Action Task</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Filters Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/40">
          {/* Search Inputs */}
          <div className="relative">
            <input 
              type="text"
              placeholder="Search by title, description or tags..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 pl-9 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-150 transition"
              id="search-tasks-input"
            />
            <Search className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-400" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[10px]"
              >
                [clear]
              </button>
            )}
          </div>

          {/* Priority filter */}
          <div className="relative">
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 bg-white/50 px-3.5 py-2.5 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-150 font-semibold"
              id="priority-filter-select"
            >
              <option value="ALL">Priority: All Tiers</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
          </div>

          {/* Assignee filter */}
          <div className="relative">
            <select
              value={assigneeFilter}
              onChange={e => setAssigneeFilter(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 bg-white/50 px-3.5 py-2.5 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-150 font-semibold"
              id="assignee-filter-select"
            >
              <option value="ALL">Assignee: All Members</option>
              {STATIC_MEMBERS.map(m => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. Columns & Kanban Stage */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        
        {/* Column: TODO */}
        {(() => {
          const colTasks = currentFilteredList.filter(t => t.status === 'TODO');
          const hasOver = dragOverColumn === 'TODO';
          return (
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragOverColumn('TODO'); }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, 'TODO')}
              className={`flex flex-col rounded-2xl border p-4 transition-all duration-200 ${
                hasOver ? 'border-blue-400 bg-blue-50/10 scale-[0.99]' : 'border-slate-100 bg-slate-50/40 dark:border-slate-900/60 dark:bg-slate-900/20'
              }`}
            >
              <div className="sticky top-0 bg-transparent flex items-center justify-between pb-3.5 border-b border-slate-200/40 dark:border-slate-850 mb-4 z-10">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider">Backlog Inbox</span>
                </div>
                <span className="rounded-lg bg-slate-200/50 dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-black text-slate-600 dark:text-slate-400">
                  {colTasks.length}
                </span>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[800px] min-h-[450px]">
                {colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 border border-dashed border-slate-200/50 dark:border-slate-800/50 rounded-2xl text-center">
                    <Info className="h-6 w-6 text-slate-400 mb-2" />
                    <p className="text-[11px] text-slate-400">Empty Backlog</p>
                  </div>
                ) : (
                  colTasks.map(task => renderTaskCard(task))
                )}
              </div>
            </div>
          );
        })()}

        {/* Column: IN_PROGRESS */}
        {(() => {
          const colTasks = currentFilteredList.filter(t => t.status === 'IN_PROGRESS');
          const hasOver = dragOverColumn === 'IN_PROGRESS';
          return (
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragOverColumn('IN_PROGRESS'); }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, 'IN_PROGRESS')}
              className={`flex flex-col rounded-2xl border p-4 transition-all duration-200 ${
                hasOver ? 'border-blue-400 bg-blue-50/10 scale-[0.99]' : 'border-slate-150/40 bg-blue-50/5 dark:border-slate-900/60 dark:bg-blue-900/5'
              }`}
            >
              <div className="sticky top-0 bg-transparent flex items-center justify-between pb-3.5 border-b border-blue-200/30 dark:border-slate-850 mb-4 z-10">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                  <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider">Active Sprint</span>
                </div>
                <span className="rounded-lg bg-blue-100/60 dark:bg-blue-900/50 px-2.5 py-0.5 text-[10px] font-black text-blue-600 dark:text-blue-400">
                  {colTasks.length}
                </span>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[800px] min-h-[450px]">
                {colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 border border-dashed border-blue-150/50 dark:border-slate-800/50 rounded-2xl text-center">
                    <Sparkles className="h-6 w-6 text-blue-400/75 mb-2" />
                    <p className="text-[11px] text-slate-400">No active work items</p>
                  </div>
                ) : (
                  colTasks.map(task => renderTaskCard(task))
                )}
              </div>
            </div>
          );
        })()}

        {/* Column: REVIEW */}
        {(() => {
          const colTasks = currentFilteredList.filter(t => t.status === 'REVIEW');
          const hasOver = dragOverColumn === 'REVIEW';
          return (
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragOverColumn('REVIEW'); }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, 'REVIEW')}
              className={`flex flex-col rounded-2xl border p-4 transition-all duration-200 ${
                hasOver ? 'border-amber-400 bg-amber-50/10 scale-[0.99]' : 'border-slate-100 bg-amber-55/5 dark:border-slate-900/60 dark:bg-amber-900/5'
              }`}
            >
              <div className="sticky top-0 bg-transparent flex items-center justify-between pb-3.5 border-b border-amber-200/30 mb-4 z-10">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider">Quality Audit</span>
                </div>
                <span className="rounded-lg bg-amber-100/50 dark:bg-amber-900/50 px-2.5 py-0.5 text-[10px] font-black text-amber-600 dark:text-amber-400">
                  {colTasks.length}
                </span>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[800px] min-h-[450px]">
                {colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 border border-dashed border-amber-200/50 dark:border-slate-800/50 rounded-2xl text-center">
                    <UserCheck className="h-6 w-6 text-amber-400/80 mb-2" />
                    <p className="text-[11px] text-slate-400">No review pending</p>
                  </div>
                ) : (
                  colTasks.map(task => renderTaskCard(task))
                )}
              </div>
            </div>
          );
        })()}

        {/* Column: DONE */}
        {(() => {
          const colTasks = currentFilteredList.filter(t => t.status === 'DONE');
          const hasOver = dragOverColumn === 'DONE';
          return (
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragOverColumn('DONE'); }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, 'DONE')}
              className={`flex flex-col rounded-2xl border p-4 transition-all duration-200 ${
                hasOver ? 'border-green-400 bg-green-50/10 scale-[0.99]' : 'border-slate-100 bg-green-55/5 dark:border-slate-900/60 dark:bg-green-900/5'
              }`}
            >
              <div className="sticky top-0 bg-transparent flex items-center justify-between pb-3.5 border-b border-green-200/30 mb-4 z-10">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider">Done & Delivered</span>
                </div>
                <span className="rounded-lg bg-green-100/50 dark:bg-green-900/50 px-2.5 py-0.5 text-[10px] font-black text-green-600 dark:text-green-400">
                  {colTasks.length}
                </span>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[800px] min-h-[450px]">
                {colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 border border-dashed border-green-250/50 dark:border-slate-800/50 rounded-2xl text-center">
                    <Check className="h-6 w-6 text-green-450 mb-2" />
                    <p className="text-[11px] text-slate-400">No finished delivery yet</p>
                  </div>
                ) : (
                  colTasks.map(task => renderTaskCard(task))
                )}
              </div>
            </div>
          );
        })()}

      </div>

      {/* 4. Sliding-over Task Details Drawer */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/55 backdrop-blur-sm">
            
            {/* Click outside to close */}
            <div 
              className="absolute inset-0"
              onClick={() => setSelectedTask(null)}
            />

            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="relative w-full max-w-4xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden"
              id="task-details-drawer"
            >
              {/* Drawer Top Header info */}
              <div className="border-b border-slate-100 dark:border-slate-800 p-5 flex items-center justify-between bg-slate-50/65 dark:bg-slate-950/20 backdrop-blur">
                <div className="flex items-center space-x-3.5">
                  <span className="text-xs font-extrabold font-mono text-blue-600 bg-blue-50 dark:bg-blue-900/40 px-3 py-1 rounded-full dark:text-blue-400">
                    #TASK-{selectedTask.id.substring(0,6).toUpperCase()}
                  </span>
                  
                  {/* Priority indicator selection list */}
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] text-slate-400 uppercase font-black">Status:</span>
                    <select
                      value={selectedTask.status}
                      onChange={e => handleInlineStatusChange(e.target.value as any)}
                      className="text-xs font-extrabold border-none bg-transparent hover:underline text-blue-600 focus:outline-none focus:ring-0"
                      id="inline-status-select"
                    >
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="REVIEW">REVIEW</option>
                      <option value="DONE">DONE</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button 
                    onClick={handleToggleWatcher}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition ${
                      (selectedTask.watchers || []).some(w => w.userId === profile.uid)
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 hover:bg-slate-100 text-slate-550 dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-400'
                    }`}
                    title="Watch updates option"
                    id="watcher-toggle-btn"
                  >
                    Watchers ({(selectedTask.watchers || []).length})
                  </button>
                  <button 
                    onClick={() => setSelectedTask(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    id="close-drawer-btn"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Drawer core content frame */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* LEFT SECTION (70%) */}
                  <div className="lg:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-xl font-bold font-sans text-slate-900 dark:text-slate-100">
                        {selectedTask.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-sans font-medium">
                        <span>Created by {selectedTask.createdByName || 'Sarah Connor'}</span>
                        <span>•</span>
                        <span>{selectedTask.createdAt}</span>
                      </p>
                    </div>

                    {/* Task Description */}
                    <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Project Specification</h4>
                      <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-2 whitespace-pre-wrap">
                        {selectedTask.description}
                      </div>

                      {/* Code block helper render if appropriate */}
                      {selectedTask.title.toLowerCase().includes('boilerplate') && (
                        <pre className="bg-slate-900 border text-slate-100 dark:border-slate-800 p-4 rounded-xl text-[10.5px] font-mono leading-relaxed overflow-x-auto">
                          {`// Next.js structural layout definition\nimport React from 'react';\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body className="antialiased">{children}</body>\n    </html>\n  );\n}`}
                        </pre>
                      )}
                    </div>

                    {/* Dynamic Checklists Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b pb-1 dark:border-slate-800">
                        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Subtask Checklists</h4>
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                          {Math.round(
                            (((selectedTask.checklists || []).filter(c => c.done).length) /
                              (Math.max((selectedTask.checklists || []).length, 1))) * 100
                          )}% solved
                        </span>
                      </div>

                      <div className="space-y-2">
                        {(selectedTask.checklists || []).map(item => (
                          <div 
                            key={item.id}
                            onClick={() => handleToggleChecklist(item.id, item.done)}
                            className="flex items-center space-x-2.5 p-2 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200/50 dark:border-slate-800 rounded-xl cursor-pointer transition text-xs"
                          >
                            <input 
                              type="checkbox"
                              checked={item.done}
                              readOnly
                              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className={`text-slate-700 dark:text-slate-300 font-sans font-medium ${item.done ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Add Checklist form */}
                      <form onSubmit={handleAddChecklistLine} className="flex gap-2">
                        <input 
                          type="text"
                          required
                          placeholder="Inject active checklist action item..."
                          value={newChecklistText}
                          onChange={e => setNewChecklistText(e.target.value)}
                          className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 focus:outline-none text-left"
                          id="new-checklist-item-input"
                        />
                        <button 
                          type="submit"
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl text-xs font-black"
                          id="add-checklist-item-btn"
                        >
                          Append
                        </button>
                      </form>
                    </div>

                    {/* Chat activity Discussion comment thread list */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Discussion Board</h4>
                      
                      <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                        {(selectedTask.comments || []).length === 0 ? (
                          <p className="text-[10px] text-slate-400 text-center italic py-4">No comments posted yet. Start the conversation below!</p>
                        ) : (
                          (selectedTask.comments || []).map(comm => (
                            <div 
                              key={comm.id}
                              className="flex items-start space-x-3 bg-slate-50/50 p-3.5 rounded-2xl border dark:bg-slate-950/20 dark:border-slate-800"
                            >
                              <img 
                                src={comm.userPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comm.userName}`} 
                                alt="" 
                                className="h-7 w-7 rounded-lg bg-blue-100"
                              />
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200 leading-none">{comm.userName}</span>
                                  <span className="text-[9px] font-mono text-slate-400">{new Date(comm.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="text-[11.5px] text-slate-600 dark:text-slate-350 leading-relaxed font-sans">{comm.text}</p>
                                
                                {/* Reaction outputs */}
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  {EMOJIS.map(emoji => {
                                    const match = (comm.reactions || []).find(r => r.emoji === emoji);
                                    const count = match ? match.users.length : 0;
                                    const active = match ? match.users.includes(profile.uid) : false;
                                    return (
                                      <button
                                        key={emoji}
                                        onClick={() => handleCommentReaction(comm.id, emoji)}
                                        className={`px-1.5 py-0.5 rounded text-[10px] flex items-center space-x-1 transition ${
                                          active 
                                            ? 'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
                                            : 'bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-800'
                                        }`}
                                      >
                                        <span>{emoji}</span>
                                        {count > 0 && <span>{count}</span>}
                                      </button>
                                    );
                                  })}
                                </div>

                              </div>
                            </div>
                          ))
                        )}
                      </div>

                    </div>

                    {/* Timeline logs */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Activity Timeline</h4>
                      <div className="relative border-l border-slate-200/60 dark:border-slate-800 pl-4 space-y-3 pl-3">
                        {(selectedTask.activities || []).slice().reverse().map(act => (
                          <div key={act.id} className="relative text-xs">
                            <span className="absolute -left-[19px] top-1 h-2 w-2 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                            <div className="text-slate-700 dark:text-slate-300 font-sans font-medium">
                              <span className="font-bold">{act.userName}</span>: {act.text}
                            </div>
                            <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">{new Date(act.createdAt).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* RIGHT SIDEBAR (30%) */}
                  <div className="lg:col-span-1 space-y-6">
                    
                    {/* Task Info Panel widget */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-4 dark:border-slate-800 bg-white/50 dark:bg-slate-950/20">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Classification</h4>
                      
                      <div className="space-y-3.5 text-xs">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-black">Assignee Name</label>
                          <span className="font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-blue-500" />
                            {selectedTask.assignedToName}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-black">Priority Tier</label>
                          <select 
                            value={selectedTask.priority}
                            onChange={(e) => handleInlinePriorityChange(e.target.value as any)}
                            className="bg-transparent border-none text-slate-800 dark:text-slate-100 font-bold focus:ring-0 p-0 hover:underline"
                            id="inline-priority-select"
                          >
                            <option value="LOW">LOW</option>
                            <option value="MEDIUM">MEDIUM</option>
                            <option value="HIGH">HIGH</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-black">Due Target</label>
                          <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block flex items-center gap-1.5 font-sans font-medium">
                            <Calendar className="h-3.5 w-3.5 text-blue-500" />
                            {selectedTask.dueDate}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-black">Department</label>
                          <span className="font-bold text-slate-800 dark:text-slate-100 mt-0.5 block leading-none capitalize">
                            {selectedTask.department || 'Software Engineering'}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-black">Target Sprint</label>
                          <span className="font-bold text-slate-800 dark:text-slate-100 mt-0.5 block">
                            {selectedTask.sprint || 'Sprint Three'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Tags section updates */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Sprint Tags</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(selectedTask.tags || []).map(t => (
                          <span 
                            key={t}
                            className="px-2 py-1 text-[10px] font-extrabold uppercase rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 border border-blue-100 dark:border-blue-800"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Attachments Section list */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Attached Rigs</h4>
                      
                      {/* Attachments Dropzone area */}
                      <div 
                        onDragOver={(e) => { e.preventDefault(); setIsDragAttachmentsOver(true); }}
                        onDragLeave={() => setIsDragAttachmentsOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragAttachmentsOver(false);
                          if (e.dataTransfer.files) handleAttachmentUpload(e.dataTransfer.files);
                        }}
                        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                          isDragAttachmentsOver 
                            ? 'border-blue-500 bg-blue-50/15'
                            : 'border-slate-200 hover:border-blue-400 dark:border-slate-800'
                        }`}
                        onClick={() => {
                          const fileInput = document.getElementById('drawer-attach-input_raw');
                          fileInput?.click();
                        }}
                      >
                        <input 
                          type="file" 
                          id="drawer-attach-input_raw" 
                          multiple 
                          className="hidden" 
                          onChange={(e) => {
                            if (e.target.files) handleAttachmentUpload(e.target.files);
                          }}
                        />
                        <Paperclip className="h-5 w-5 mx-auto text-slate-400 mb-1" />
                        <span className="text-[10px] text-slate-400 block">Drag & drop files or click to add archive</span>
                      </div>

                      <div className="space-y-2">
                        {(selectedTask.attachments || []).map(att => (
                          <div 
                            key={att.id || att.name}
                            className="p-2 border dark:border-slate-800 rounded-lg flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-850"
                          >
                            <div className="flex items-center space-x-1.5 overflow-hidden">
                              <Paperclip className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate" title={att.name}>{att.name}</span>
                            </div>
                            <button 
                              title="Download Attachment file"
                              className="text-slate-400 hover:text-blue-600 p-1"
                              id="download-attachment-btn"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                    </div>

                    {/* Related constraints */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Related tickets</h4>
                      <div className="space-y-1.5">
                        <div className="p-2 border dark:border-slate-800 rounded-lg text-xs flex items-center space-x-2 bg-rose-50/20 text-rose-600">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Blocked by: #TASK-849 Database Sync</span>
                        </div>
                        <div className="p-2 border dark:border-slate-800 rounded-lg text-xs flex items-center space-x-2 bg-blue-50/20 text-blue-600">
                          <Info className="h-3.5 w-3.5" />
                          <span>Depends on: #TASK-291 Core auth handlers</span>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              </div>

              {/* Chat Send/Discussion persistent bar at the base */}
              <div className="border-t border-slate-100 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-950/40 relative">
                
                {/* Auto Mentions dropdown floating popup */}
                {showMentions && (
                  <div className="absolute left-4 bottom-[72px] right-4 bg-white dark:bg-slate-950 rounded-xl border dark:border-slate-800 shadow-2xl overflow-hidden py-1 z-50">
                    <div className="px-3 py-1.5 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest border-b dark:border-slate-900">
                      Mention Workspace Employee or Intern
                    </div>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-900 max-h-36 overflow-y-auto">
                      {getFilteredMembers().map(m => (
                        <li 
                          key={m.id}
                          className="px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer flex items-center justify-between"
                          onClick={() => handleSelectMentionUser(m.name)}
                        >
                          <span className="font-bold text-slate-700 dark:text-slate-300">{m.name}</span>
                          <span className="text-[10px] text-slate-400">{m.roleAndDept}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Snippets / Tooltip suggestions */}
                <div className="flex items-center space-x-2 mb-2">
                  <button 
                    onClick={() => handleApplySnippet('QA and compliance rules validated.')}
                    className="text-[9px] font-bold text-slate-400 hover:text-blue-600 bg-white border px-2 py-1 rounded dark:bg-slate-900 dark:border-slate-800 transition"
                  >
                    + QA standard
                  </button>
                  <button 
                    onClick={() => handleApplySnippet('Code merged to master branch.')}
                    className="text-[9px] font-bold text-slate-400 hover:text-blue-600 bg-white border px-2 py-1 rounded dark:bg-slate-900 dark:border-slate-800 transition"
                  >
                    + Merged master
                  </button>
                  <button 
                    onClick={() => handleApplySnippet('Blocked pending credentials response.')}
                    className="text-[9px] font-bold text-slate-400 hover:text-blue-605 bg-white border px-2 py-1 rounded dark:bg-slate-900 dark:border-slate-800 transition"
                  >
                    + Blocked wait
                  </button>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      placeholder="Write comment, mention with @, inject snippets above..."
                      value={commentText}
                      onChange={e => handleCommentChangeRaw(e.target.value)}
                      className="w-full text-xs px-3.5 py-3 pr-20 rounded-xl border border-slate-200 bg-white placeholder-slate-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 focus:ring-1 focus:ring-blue-500"
                      id="feed-comment-input"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment();
                      }}
                    />
                    <div className="absolute right-2 top-2.5 flex items-center space-x-1.5 text-slate-400">
                      <button 
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="p-1 hover:text-slate-600 rounded hover:bg-slate-200"
                        title="Add emoji"
                        id="emoji-picker-trigger"
                      >
                        <Smile className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={handleAddComment}
                    className="rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-700 font-bold transition flex items-center justify-center"
                    id="submit-comment-btn"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                {/* Floating Emoji Selector */}
                {showEmojiPicker && (
                  <div className="absolute right-14 bottom-14 bg-white dark:bg-slate-950 border dark:border-slate-800 shadow-2xl p-2 rounded-xl flex gap-1 z-50">
                    {EMOJIS.map(emoji => (
                      <button 
                        key={emoji}
                        onClick={() => {
                          setCommentText(prev => prev + emoji);
                          setShowEmojiPicker(false);
                        }}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded text-sm text-[16px]"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Create Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 max-w-2xl w-full dark:bg-slate-900 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto"
            id="create-task-modal-box"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
                Launch Action Item Backlog
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                id="close-modal-header-btn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs font-sans">
              
              <div>
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="e.g. Code standard review integrations"
                  maxLength={100}
                  id="task-title-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Specification & Details</label>
                <textarea
                  required
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="Inscribe details here. Code templates or instruction blocks can be written directly."
                  id="task-details-textarea"
                />
              </div>

              {/* Grid 3-column metadata */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Priority Ranking</label>
                  <select
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    id="new-priority-select"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Target Sprint</label>
                  <input
                    type="text"
                    required
                    value={newSprint}
                    onChange={e => setNewSprint(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-850 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    placeholder="e.g. Sprint 3"
                    id="new-sprint-input"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={e => setNewDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    id="new-due-date-input"
                  />
                </div>
              </div>

              {/* Tags comma split input */}
              <div>
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newTagsStr}
                  onChange={e => setNewTagsStr(e.target.value)}
                  placeholder="e.g. Frontend, Backend, Urgent, Bug"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-semibold"
                  id="tags-csv-input"
                />
              </div>

              {/* DYNAMIC MEMBER DROPDOWN */}
              <div className="relative" ref={memberSearchRef}>
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Assign Employee / Intern</label>
                
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search intern or engineer name..."
                    value={memberSearchQuery}
                    onChange={(e) => {
                      setMemberSearchQuery(e.target.value);
                      setShowMemberDropdown(true);
                      setSelectedMemberId(null);
                      setNewAssignee(e.target.value);
                    }}
                    onFocus={() => setShowMemberDropdown(true)}
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 transition"
                    id="assignee-member-search"
                  />
                  <Search className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-400" />
                </div>

                {showMemberDropdown && (
                  <ul className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white dark:bg-slate-950 border dark:border-slate-800 rounded-xl shadow-2xl py-1 divide-y dark:divide-slate-900 divide-slate-100 font-sans">
                    {getFilteredMembers().length === 0 ? (
                      <li className="p-3 text-[10px] text-slate-400 text-center">No matching members or interns found</li>
                    ) : (
                      getFilteredMembers().map(member => (
                        <li 
                          key={member.id}
                          onClick={() => {
                            setSelectedMemberId(member.id);
                            setMemberSearchQuery(member.name);
                            setNewAssignee(member.name);
                            setShowMemberDropdown(false);
                          }}
                          className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer flex items-center justify-between text-left transition"
                        >
                          <div>
                            <span className="font-extrabold text-xs text-slate-800 dark:text-slate-150 block">{member.name}</span>
                            <span className="text-[9px] text-slate-400">{member.email}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{member.roleAndDept}</span>
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </div>

              {/* Attachment upload */}
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-wide mb-1">Attached Files</label>
                <div 
                  className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center cursor-pointer hover:border-blue-400 dark:border-slate-800 transition"
                  onClick={() => {
                    const fileInput = document.getElementById('modal-attach-input_raw');
                    fileInput?.click();
                  }}
                >
                  <input 
                    type="file" 
                    id="modal-attach-input_raw" 
                    multiple 
                    className="hidden" 
                    onChange={(e) => {
                      if (e.target.files) handleAttachmentUpload(e.target.files);
                    }}
                  />
                  <Paperclip className="h-5 w-5 mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-400 block">Click to select files from device</span>
                </div>

                {/* Display file row */}
                {localAttachedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {localAttachedFiles.map(f => (
                      <span key={f.id} className="inline-flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg border text-[10px] font-bold text-slate-700">
                        <Paperclip className="h-3 w-3 text-blue-600" />
                        <span>{f.name} ({f.size})</span>
                        <X 
                          className="h-3 w-3 text-red-500 ml-1 cursor-pointer hover:scale-110" 
                          onClick={(e) => {
                            e.stopPropagation();
                            setLocalAttachedFiles(prev => prev.filter(x => x.id !== f.id));
                          }}
                        />
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Save draft toggle check */}
              <div className="flex items-center space-x-2 pt-2">
                <input 
                  type="checkbox" 
                  id="draft-checkbox" 
                  checked={draftMode}
                  onChange={e => setDraftMode(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0 h-4 w-4"
                />
                <label htmlFor="draft-checkbox" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 select-none cursor-pointer">
                  Save draft (will initiate in backlog Todo state)
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-black text-slate-500 hover:bg-slate-50 transition dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-black text-white hover:bg-blue-700 shadow-lg shadow-blue-500/10 transition"
                  id="submit-create-task-form-btn"
                >
                  Create Task
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

    </div>
  );

  // Render dynamic task card
  function renderTaskCard(task: AdvancedTask) {
    // Priority badge themes
    const priorityColor = 
      task.priority === 'HIGH' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30' :
      task.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30' :
      'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-150';

    return (
      <div 
        key={task.id}
        draggable
        onDragStart={(e) => handleDragStart(e, task.id)}
        onClick={() => setSelectedTask(task)}
        className="group relative rounded-2xl bg-white p-5 border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-xl dark:bg-slate-900 dark:border-slate-800 hover:scale-[1.01] transition-all duration-300 cursor-pointer text-xs"
      >
        <div className="flex items-start justify-between gap-2.5">
          <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider ${priorityColor}`}>
            {task.priority || 'MEDIUM'}
          </span>
          
          <div className="flex items-center space-x-1.5 opacity-0 group-hover:opacity-100 transition duration-150">
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedTask(task); }}
              className="text-slate-400 hover:text-blue-600"
              title="Open Task Details Drawer"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
            {(profile?.role === 'ADMIN' || profile?.role === 'MANAGER') && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleDeleteTaskObj(task.id); }}
                className="text-slate-400 hover:text-rose-600"
                title="Delete task from backlog"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <h4 className="mt-3 text-xs font-extrabold text-slate-800 dark:text-slate-200 leading-tight tracking-tight hover:text-blue-600 transition truncate">
          {task.title}
        </h4>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-sans">
          {task.description}
        </p>

        {/* Tags chips wrapper list */}
        <div className="mt-3 flex flex-wrap gap-1">
          {(task.tags || []).map(t => (
            <span 
              key={t}
              className="px-1.5 py-0.5 text-[8.5px] font-bold uppercase rounded-md bg-blue-50/50 text-blue-600/80 dark:bg-blue-950/20 dark:text-blue-400"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Dynamic solve checklists summary metrics */}
        {task.checklists && task.checklists.length > 0 && (
          <div className="mt-3 flex items-center space-x-1.5 text-[10px] text-slate-400">
            <CheckSquare className="h-3 w-3 text-blue-500" />
            <span>
              Checklists: {task.checklists.filter(c => c.done).length}/{task.checklists.length}
            </span>
            <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500"
                style={{ width: `${(task.checklists.filter(c => c.done).length / task.checklists.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom meta stats */}
        <div className="mt-4 pt-3 border-t border-slate-100/60 dark:border-slate-850/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span className="flex items-center gap-1 font-sans">
            <Calendar className="h-3 w-3 text-blue-500/70" />
            <span>{task.dueDate}</span>
          </span>
          <span className="flex items-center gap-1 font-sans font-bold text-slate-600 dark:text-slate-400">
            <User className="h-3 w-3 text-blue-500/75" />
            <span>{task.assignedToName?.split(' ')[0]}</span>
          </span>
        </div>
      </div>
    );
  }
};
