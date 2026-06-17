export interface Certificate {
  id: string;
  userId: string;
  userName: string;
  courseTitle: string;
  issuedAt: string;
  hash: string;
}

export interface Badge {
  id: string;
  userId: string;
  name: string;
  description: string;
  image: string;
  awardedAt: string;
}
