export interface Member {
  id: string;
  name: string;
  role: string;
  image: string;
  bio?: string;
  isLeader?: boolean;
}

export interface Award {
  id: string;
  competition: string;
  achievement: string;
  year: string;
  organizer: string;
  tier: 'gold' | 'silver' | 'bronze' | 'special';
  photo?: string;
}

export interface StatCounter {
  id: string;
  value: number;
  suffix?: string;
  label: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

/**
 * Thông tin trưởng nhóm và 13 thành viên Trade Warrior.
 * Đặt ảnh chân dung vào thư mục: public/assets/members/<tên-file>.jpg
 * Nếu chưa có ảnh, giao diện sẽ tự động hiển thị chữ cái đầu của tên.
 */
export const LEADER: Member = {
  id: 'nguyen-minh-tan',
  name: 'Nguyễn Minh Tân',
  role: 'Trưởng nhóm',
  image: '/assets/members/nguyen-minh-tan.jpg',
  bio: 'Người giữ lửa và định hướng chiến lược cho Trade Warrior qua các đấu trường học thuật và thực chiến thương mại. Luôn tin rằng kỷ luật, tốc độ thích nghi và tinh thần đồng đội là vũ khí sắc bén nhất.',
  isLeader: true,
};

export const MEMBERS: Member[] = [
  {
    id: 'anh-duong',
    name: 'Ánh Dương',
    role: 'Chiến lược & Nghiên cứu thị trường',
    image: '/assets/members/anh-duong.jpg',
  },
  {
    id: 'gia-quyen',
    name: 'Gia Quyên',
    role: 'Phân tích tài chính & Mô hình',
    image: '/assets/members/gia-quyen.jpg',
  },
  {
    id: 'huynh-giao',
    name: 'Huỳnh Giao',
    role: 'Thuyết trình & Đối ngoại',
    image: '/assets/members/huynh-giao.jpg',
  },
  {
    id: 'lan-anh',
    name: 'Lan Anh',
    role: 'Truyền thông & Thương hiệu',
    image: '/assets/members/lan-anh.jpg',
  },
  {
    id: 'le-thuy-trang',
    name: 'Lê Thùy Trang',
    role: 'Phát triển ý tưởng & Pitching',
    image: '/assets/members/le-thuy-trang.jpg',
  },
  {
    id: 'mai-minh-huy',
    name: 'Mai Minh Huy',
    role: 'Phân tích dữ liệu & Tăng trưởng',
    image: '/assets/members/mai-minh-huy.jpg',
  },
  {
    id: 'ngoc-tran',
    name: 'Ngọc Trân',
    role: 'Quản trị vận hành & Chuỗi cung ứng',
    image: '/assets/members/ngoc-tran.jpg',
  },
  {
    id: 'nhu-hoa',
    name: 'Như Hoa',
    role: 'Nghiên cứu khách hàng & Insight',
    image: '/assets/members/nhu-hoa.jpg',
  },
  {
    id: 'phuong-bang',
    name: 'Phương Băng',
    role: 'Thiết kế & Trải nghiệm trình bày',
    image: '/assets/members/phuong-bang.jpg',
  },
  {
    id: 'thao',
    name: 'Thảo',
    role: 'Kế hoạch kinh doanh & Go-to-Market',
    image: '/assets/members/thao.jpg',
  },
  {
    id: 'tuong-linh',
    name: 'Tường Linh',
    role: 'Thương mại quốc tế & Xuất nhập khẩu',
    image: '/assets/members/tuong-linh.jpg',
  },
  {
    id: 'van-cu',
    name: 'Văn Cừ',
    role: 'Phân tích rủi ro & Logistics',
    image: '/assets/members/van-cu.jpg',
  },
  {
    id: 'vinh',
    name: 'Vinh',
    role: 'Chiến lược số & Thương mại điện tử',
    image: '/assets/members/vinh.jpg',
  },
];

/**
 * Số liệu thành tích nổi bật (hiển thị với bộ đếm tăng dần khi cuộn tới).
 * Cập nhật con số thực tế của team tại đây.
 */
export const AWARD_STATS: StatCounter[] = [
  { id: 'awards', value: 12, suffix: '+', label: 'Giải thưởng đạt được' },
  { id: 'competitions', value: 18, suffix: '+', label: 'Cuộc thi đã chinh chiến' },
  { id: 'members', value: 14, label: 'Chiến binh nòng cốt' },
  { id: 'finals', value: 90, suffix: '%', label: 'Tỷ lệ vào vòng Chung kết' },
];

/**
 * Danh sách giải thưởng — dễ dàng thêm/sửa từng giải tại đây.
 */
export const AWARDS: Award[] = [
  {
    id: 'award-1',
    competition: 'Ngày hội Khởi nghiệp & Tìm kiếm Ý tưởng Sáng tạo lần X',
    achievement: 'Giải Tiềm năng',
    year: '2026',
    organizer: 'NIIC & Trường Đại học Nguyễn Tất Thành',
    tier: 'gold',
    photo: '/assets/team/team-08.jpg',
  },
  {
    id: 'award-2',
    competition: 'Cuộc thi Kinh doanh Số lần 1',
    achievement: 'Giải Tiềm năng (Chung kết)',
    year: '2026',
    organizer: 'Khoa Quản trị Kinh doanh & CLB Kinh tế số — ĐH Nguyễn Tất Thành',
    tier: 'gold',
    photo: '/assets/team/team-02.jpg',
  },
  {
    id: 'award-3',
    competition: 'Chuyên đề & Trao giải “Từ Giảng đường đến Kinh doanh số”',
    achievement: 'Vinh danh Dự án Đổi mới Sáng tạo',
    year: '2026',
    organizer: 'IISC, NIIC & Trường Đại học Nguyễn Tất Thành',
    tier: 'special',
    photo: '/assets/team/team-07.jpg',
  },
  {
    id: 'award-4',
    competition: 'Cuộc thi Học thuật Tài chính & Kinh doanh FBA',
    achievement: 'Giải Ba Chung cuộc',
    year: '2025',
    organizer: 'Khoa Quản trị Kinh doanh (FBA)',
    tier: 'bronze',
    photo: '/assets/team/team-01.jpg',
  },
  {
    id: 'award-5',
    competition: 'Business Case & Đấu trường Thương mại Sinh viên',
    achievement: 'Top Đội thi Xuất sắc',
    year: '2024',
    organizer: 'Liên minh CLB Học thuật & Kinh doanh Sinh viên',
    tier: 'silver',
    photo: '/assets/team/team-11.jpg',
  },
];

export const TEAM_CONTACT = {
  email: 'contact@tradewarrior.team',
  location: 'TP. Hồ Chí Minh, Việt Nam',
  closingQuote:
    'Bản lĩnh được rèn giũa trên từng sàn đấu — Trade Warrior không đến để tham dự, chúng tôi đến để chiến thắng.',
  socials: [
    {
      label: 'Facebook',
      href: 'https://facebook.com',
      handle: 'fb.com/tradewarrior.team',
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com',
      handle: 'linkedin.com/company/trade-warrior',
    },
    {
      label: 'Email',
      href: 'mailto:contact@tradewarrior.team',
      handle: 'contact@tradewarrior.team',
    },
  ] as SocialLink[],
};
