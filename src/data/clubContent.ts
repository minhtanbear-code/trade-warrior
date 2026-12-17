export interface ActivityItem {
  id: string;
  index: string;
  title: string;
  audience: string;
  description: string;
  format: string;
  shape: 'cube' | 'cylinder' | 'torus';
}

export interface MetricItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  note: string;
}

export const CLUB_CONTENT = {
  shortName: 'NDEC',
  fullName: 'CLB Kinh tế số NDEC',
  university: '[Tên trường]',
  ctaText: 'Đăng ký thành viên',
  ctaUrl: 'https://forms.gle/your-google-form-link',

  hero: {
    eyebrow: 'Ấn phẩm giới thiệu · 2026',
    headline: 'Kinh tế số từ dữ liệu thực.',
    subtext:
      'CLB học thuật và thực hành dành cho sinh viên năm 1–2 muốn rèn tư duy dữ liệu, cùng mạng lưới doanh nghiệp đồng hành tài trợ.',
    scrollHint: 'Cuộn để xem dòng dữ liệu hợp thành NDEC',
  },

  about: {
    sectionCode: '01 / Về chúng tôi',
    title: 'Nơi sinh viên năm 1–2 tiếp cận bài toán kinh tế số bằng số liệu thật.',
    paragraphs: [
      'CLB Kinh tế số NDEC trực thuộc [Tên trường], tập trung vào phân tích dữ liệu kinh doanh, mô hình kinh tế nền tảng và giải quyết tình huống thực tế từ doanh nghiệp.',
      'Chúng tôi xây dựng lộ trình từ nền tảng cho sinh viên năm nhất, năm hai — kết hợp thực hành công cụ, phản biện tình huống và kết nối trực tiếp với các đơn vị tuyển dụng.',
    ],
    audiences: [
      {
        label: 'Dành cho sinh viên năm 1–2',
        detail: 'Học cách đọc dữ liệu, làm việc nhóm theo dự án thực tế và chuẩn bị hồ sơ năng lực sớm.',
      },
      {
        label: 'Dành cho doanh nghiệp tài trợ',
        detail: 'Đặt đề bài thực tế, tiếp cận nhân sự trẻ có nền tảng phân tích và đồng hành thương hiệu tại trường.',
      },
    ],
  },

  activities: {
    sectionCode: '02 / Chúng tôi làm gì',
    title: 'Ba trụ cột thực hành',
    items: [
      {
        id: 'workshop',
        index: 'A',
        title: 'Workshop phân tích dữ liệu',
        audience: 'Sinh viên năm 1–2',
        description:
          'Chuỗi buổi hướng dẫn thực hành SQL, Excel nâng cao, Python cơ bản và trực quan hóa số liệu kinh doanh trên bộ dữ liệu mẫu từ thị trường.',
        format: '2 tuần / buổi · Thực hành tại chỗ',
        shape: 'cube',
      },
      {
        id: 'case-competition',
        index: 'B',
        title: 'Cuộc thi case kinh tế số',
        audience: 'Sinh viên toàn trường',
        description:
          'Sân chơi giải quyết bài toán tăng trưởng, định giá và vận hành sản phẩm số do ban chuyên môn và đại diện doanh nghiệp chấm trực tiếp.',
        format: 'Thường niên · Theo đội 3–4 người',
        shape: 'cylinder',
      },
      {
        id: 'business-connect',
        index: 'C',
        title: 'Kết nối doanh nghiệp',
        audience: 'Đối tác & Tài trợ',
        description:
          'Chương trình tham quan văn phòng, tọa đàm nghề nghiệp và cơ hội thực tập sớm giữa thành viên CLB với các công ty công nghệ, tài chính, thương mại điện tử.',
        format: 'Học kỳ · Mentoring & Tuyển dụng',
        shape: 'torus',
      },
    ] as ActivityItem[],
  },

  metrics: {
    sectionCode: '03 / Dấu ấn & Số liệu',
    title: 'Những con số biết nói qua từng nhiệm kỳ.',
    items: [
      {
        id: 'members',
        value: 120,
        suffix: '+',
        label: 'Thành viên hoạt động',
        note: 'Sinh viên năm 1–4 thuộc các chuyên ngành kinh tế, dữ liệu và công nghệ.',
      },
      {
        id: 'events',
        value: 24,
        suffix: '+',
        label: 'Sự kiện & Workshop',
        note: 'Được tổ chức liên tục trong năm học với tỉ lệ tham dự thực tế cao.',
      },
      {
        id: 'partners',
        value: 15,
        suffix: '+',
        label: 'Doanh nghiệp đối tác',
        note: 'Đồng hành chuyên môn, tài trợ giải thưởng và tiếp nhận thực tập sinh.',
      },
    ] as MetricItem[],
    sponsorNote: {
      heading: 'Đồng hành cùng NDEC',
      body: 'Doanh nghiệp quan tâm tài trợ học bổng, đặt đề bài cuộc thi case hoặc tuyển dụng thực tập sinh có thể liên hệ trực tiếp ban đối ngoại CLB.',
    },
  },

  contact: {
    sectionCode: '04 / Liên hệ & Tham gia',
    title: 'Bắt đầu cùng NDEC.',
    facebookLabel: 'Facebook Fanpage',
    facebookUrl: 'https://facebook.com/ndec.club',
    emailLabel: 'Email ban điều hành',
    email: 'contact@ndec-club.edu.vn',
    copyright: 'CLB Kinh tế số NDEC · [Tên trường]',
  },
} as const;
