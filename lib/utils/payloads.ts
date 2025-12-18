export interface MagazinePayload {
  title: string;
  description: string;
  category: string;
  date: string;
  author: string;
  content?: string;
  authorAvatar?: string;
}

export default MagazinePayload;
