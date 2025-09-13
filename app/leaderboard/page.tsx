'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal, Award, TrendingUp, Calendar, Target, Star, Flame } from 'lucide-react';

// Types
interface UserStats {
  id: string;
  name: string;
  avatar?: string;
  department: string;
  role: string;
  totalResolved: number;
  currentStreak: number;
  longestStreak: number;
  avgResolutionTime: number; // in hours
  qualityScore: number; // 0-100
  monthlyResolved: number;
  weeklyResolved: number;
  badges: Badge[];
  lastActive: Date;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earnedAt: Date;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  target: number;
  completed: boolean;
  reward: string;
}

// Mock Data
const mockUsers: UserStats[] = [
  {
    id: '1',
    name: 'Ahmad Rizki',
    avatar: '/avatars/ahmad.jpg',
    department: 'Engineering',
    role: 'Senior Engineer',
    totalResolved: 156,
    currentStreak: 12,
    longestStreak: 28,
    avgResolutionTime: 4.2,
    qualityScore: 94,
    monthlyResolved: 24,
    weeklyResolved: 6,
    badges: [
      {
        id: 'speed-demon',
        name: 'Speed Demon',
        description: 'Resolve 10 issues in under 2 hours each',
        icon: '⚡',
        rarity: 'epic',
        earnedAt: new Date('2024-01-15')
      },
      {
        id: 'quality-master',
        name: 'Quality Master',
        description: 'Maintain 90%+ quality score for 30 days',
        icon: '🎯',
        rarity: 'legendary',
        earnedAt: new Date('2024-01-10')
      }
    ],
    lastActive: new Date()
  },
  {
    id: '2',
    name: 'Sari Dewi',
    avatar: '/avatars/sari.jpg',
    department: 'Quality Control',
    role: 'QC Inspector',
    totalResolved: 142,
    currentStreak: 8,
    longestStreak: 15,
    avgResolutionTime: 3.8,
    qualityScore: 96,
    monthlyResolved: 22,
    weeklyResolved: 5,
    badges: [
      {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: 'Complete 50 inspections with 100% accuracy',
        icon: '💎',
        rarity: 'legendary',
        earnedAt: new Date('2024-01-12')
      }
    ],
    lastActive: new Date()
  },
  {
    id: '3',
    name: 'Budi Santoso',
    avatar: '/avatars/budi.jpg',
    department: 'Materials',
    role: 'Materials Manager',
    totalResolved: 98,
    currentStreak: 5,
    longestStreak: 12,
    avgResolutionTime: 6.1,
    qualityScore: 88,
    monthlyResolved: 18,
    weeklyResolved: 4,
    badges: [
      {
        id: 'logistics-pro',
        name: 'Logistics Pro',
        description: 'Process 100 material requests efficiently',
        icon: '📦',
        rarity: 'rare',
        earnedAt: new Date('2024-01-08')
      }
    ],
    lastActive: new Date()
  },
  {
    id: '4',
    name: 'Lisa Maharani',
    avatar: '/avatars/lisa.jpg',
    department: 'Project Management',
    role: 'Project Coordinator',
    totalResolved: 134,
    currentStreak: 15,
    longestStreak: 22,
    avgResolutionTime: 5.3,
    qualityScore: 91,
    monthlyResolved: 20,
    weeklyResolved: 5,
    badges: [
      {
        id: 'coordinator-champion',
        name: 'Coordinator Champion',
        description: 'Successfully coordinate 50 cross-department tasks',
        icon: '🤝',
        rarity: 'epic',
        earnedAt: new Date('2024-01-14')
      }
    ],
    lastActive: new Date()
  },
  {
    id: '5',
    name: 'Eko Prasetyo',
    avatar: '/avatars/eko.jpg',
    department: 'Safety',
    role: 'Safety Officer',
    totalResolved: 87,
    currentStreak: 3,
    longestStreak: 9,
    avgResolutionTime: 4.7,
    qualityScore: 93,
    monthlyResolved: 16,
    weeklyResolved: 3,
    badges: [
      {
        id: 'safety-guardian',
        name: 'Safety Guardian',
        description: 'Prevent 25 potential safety incidents',
        icon: '🛡️',
        rarity: 'epic',
        earnedAt: new Date('2024-01-11')
      }
    ],
    lastActive: new Date()
  }
];

const mockAchievements: Achievement[] = [
  {
    id: 'streak-master',
    title: 'Streak Master',
    description: 'Maintain a 30-day resolution streak',
    icon: '🔥',
    progress: 12,
    target: 30,
    completed: false,
    reward: 'Legendary Badge + 500 XP'
  },
  {
    id: 'speed-runner',
    title: 'Speed Runner',
    description: 'Resolve 100 issues in under 3 hours each',
    icon: '⚡',
    progress: 67,
    target: 100,
    completed: false,
    reward: 'Epic Badge + 300 XP'
  },
  {
    id: 'team-player',
    title: 'Team Player',
    description: 'Help resolve 50 cross-department issues',
    icon: '🤝',
    progress: 32,
    target: 50,
    completed: false,
    reward: 'Rare Badge + 200 XP'
  },
  {
    id: 'quality-champion',
    title: 'Quality Champion',
    description: 'Maintain 95%+ quality score for 60 days',
    icon: '🏆',
    progress: 45,
    target: 60,
    completed: false,
    reward: 'Legendary Badge + 1000 XP'
  }
];

function getRarityColor(rarity: string) {
  switch (rarity) {
    case 'common': return 'bg-gray-100 text-gray-800';
    case 'rare': return 'bg-blue-100 text-blue-800';
    case 'epic': return 'bg-purple-100 text-purple-800';
    case 'legendary': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

function getPositionIcon(position: number) {
  switch (position) {
    case 1: return <Trophy className="h-6 w-6 text-yellow-500" />;
    case 2: return <Medal className="h-6 w-6 text-gray-400" />;
    case 3: return <Award className="h-6 w-6 text-amber-600" />;
    default: return <span className="text-lg font-bold text-muted-foreground">#{position}</span>;
  }
}

function LeaderboardCard({ user, position }: { user: UserStats; position: number }) {
  return (
    <Card className={`transition-all hover:shadow-md ${
      position <= 3 ? 'border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent' : ''
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
              {getPositionIcon(position)}
            </div>
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg">{user.name}</h3>
              <p className="text-sm text-muted-foreground">{user.department} • {user.role}</p>
            </div>
          </div>
          <div className="text-right space-y-1">
            <div className="flex items-center space-x-2">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="font-bold text-lg">{user.currentStreak}</span>
              <span className="text-sm text-muted-foreground">streak</span>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-green-500" />
              <span className="font-semibold">{user.totalResolved}</span>
              <span className="text-sm text-muted-foreground">resolved</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{user.qualityScore}%</div>
            <div className="text-xs text-muted-foreground">Quality Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{user.avgResolutionTime.toFixed(1)}h</div>
            <div className="text-xs text-muted-foreground">Avg Resolution</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{user.monthlyResolved}</div>
            <div className="text-xs text-muted-foreground">This Month</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{user.longestStreak}</div>
            <div className="text-xs text-muted-foreground">Best Streak</div>
          </div>
        </div>

        {user.badges.length > 0 && (
          <div className="mt-4">
            <div className="text-sm font-medium mb-2">Recent Badges</div>
            <div className="flex flex-wrap gap-2">
              {user.badges.slice(0, 3).map((badge) => (
                <Badge
                  key={badge.id}
                  variant="secondary"
                  className={getRarityColor(badge.rarity)}
                >
                  <span className="mr-1">{badge.icon}</span>
                  {badge.name}
                </Badge>
              ))}
              {user.badges.length > 3 && (
                <Badge variant="outline">+{user.badges.length - 3} more</Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const progressPercentage = (achievement.progress / achievement.target) * 100;
  
  return (
    <Card className={achievement.completed ? 'border-green-200 bg-green-50' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{achievement.icon}</div>
            <div>
              <h4 className="font-semibold">{achievement.title}</h4>
              <p className="text-sm text-muted-foreground">{achievement.description}</p>
            </div>
          </div>
          {achievement.completed && (
            <Badge className="bg-green-100 text-green-800">Completed</Badge>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{achievement.progress}/{achievement.target}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Reward: {achievement.reward}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'all'>('monthly');
  
  const sortedUsers = useMemo(() => {
    const users = [...mockUsers];
    
    switch (timeframe) {
      case 'weekly':
        return users.sort((a, b) => b.weeklyResolved - a.weeklyResolved);
      case 'monthly':
        return users.sort((a, b) => b.monthlyResolved - a.monthlyResolved);
      case 'all':
      default:
        return users.sort((a, b) => b.totalResolved - a.totalResolved);
    }
  }, [timeframe]);

  const topPerformers = sortedUsers.slice(0, 3);
  const departmentStats = useMemo(() => {
    const stats = mockUsers.reduce((acc, user) => {
      if (!acc[user.department]) {
        acc[user.department] = {
          totalResolved: 0,
          avgQuality: 0,
          memberCount: 0
        };
      }
      acc[user.department].totalResolved += user.totalResolved;
      acc[user.department].avgQuality += user.qualityScore;
      acc[user.department].memberCount += 1;
      return acc;
    }, {} as Record<string, { totalResolved: number; avgQuality: number; memberCount: number }>);
    
    // Calculate averages
    Object.keys(stats).forEach(dept => {
      stats[dept].avgQuality = stats[dept].avgQuality / stats[dept].memberCount;
    });
    
    return Object.entries(stats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.totalResolved - a.totalResolved);
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-muted-foreground mt-2">
            Track performance, streaks, and achievements across the team
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Tabs value={timeframe} onValueChange={(value) => setTimeframe(value as any)}>
            <TabsList>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="all">All Time</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Top Performers Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topPerformers.map((user, index) => (
          <Card key={user.id} className={`text-center ${
            index === 0 ? 'border-yellow-200 bg-gradient-to-b from-yellow-50 to-white' :
            index === 1 ? 'border-gray-200 bg-gradient-to-b from-gray-50 to-white' :
            'border-amber-200 bg-gradient-to-b from-amber-50 to-white'
          }`}>
            <CardContent className="p-6">
              <div className="flex justify-center mb-4">
                {getPositionIcon(index + 1)}
              </div>
              <Avatar className="h-16 w-16 mx-auto mb-4">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <h3 className="font-semibold text-lg">{user.name}</h3>
              <p className="text-sm text-muted-foreground mb-2">{user.department}</p>
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <span>{user.currentStreak}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Target className="h-4 w-4 text-green-500" />
                  <span>{timeframe === 'weekly' ? user.weeklyResolved : 
                         timeframe === 'monthly' ? user.monthlyResolved : 
                         user.totalResolved}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="individual" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="individual">Individual Rankings</TabsTrigger>
          <TabsTrigger value="departments">Department Stats</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="individual" className="space-y-4">
          {sortedUsers.map((user, index) => (
            <LeaderboardCard key={user.id} user={user} position={index + 1} />
          ))}
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departmentStats.map((dept, index) => (
              <Card key={dept.name}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{dept.name}</CardTitle>
                    <Badge variant="outline">#{index + 1}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Resolved</span>
                      <span className="font-semibold">{dept.totalResolved}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg Quality</span>
                      <span className="font-semibold">{dept.avgQuality.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Team Members</span>
                      <span className="font-semibold">{dept.memberCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg per Member</span>
                      <span className="font-semibold">{Math.round(dept.totalResolved / dept.memberCount)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockAchievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}