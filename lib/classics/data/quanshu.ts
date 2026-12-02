/**
 * 《Tử Vi》— 
 *
 * （）
 * Tử Vi，， 10 。
 */

import type { Book } from '../types';

export const ziWeiQuanShu: Book = {
  title: 'Tử Vi斗数全书',
  slug: 'quanshu',
  dynasty: '明代',
  author: '罗洪先 编',
  intro: 'Tử Vi斗数最系统的古籍，强调十二宫与四化的关系。是清代以降Tử Vi学者的主要教材。',
  wordCount: 100000,
  chapters: [
    {
      title: '十二宫论·Mệnh Cung',
      subtitle: '看命之根本',
      paragraphs: [
        {
          id: 'qs-1-1',
          idx: 1,
          text: 'Mệnh Cung者，一身之根本，万事之枢纽。Mệnh Cung定，则一生格局定。看Mệnh Cung先看主星，次看辅煞，再看四化与三方四正之会照。',
        },
        {
          id: 'qs-1-2',
          idx: 2,
          text: 'Mệnh Cung主星庙旺，主先天优势，做事事半功倍；落陷则主先天劣势，但反主大成——落陷之人有"不甘"二字推动，反能爆发出庙旺命格做不到的逆袭。',
        },
        {
          id: 'qs-1-3',
          idx: 3,
          text: 'Mệnh Cung见六吉星（Tả PhụHữu BậtVăn XươngVăn KhúcThiên KhôiThiên Việt），主一生贵人不绝；Mệnh Cung见六煞星（Kình DươngĐà LaHỏa TinhLinh TinhĐịa KhôngĐịa Kiếp），主多波折磨砺，但若能忍过，反成大器。',
        },
      ],
    },
    {
      title: '十二宫论·Tài Bạch Cung',
      subtitle: '财源所在',
      paragraphs: [
        {
          id: 'qs-2-1',
          idx: 1,
          text: 'Tài Bạch Cung主一生之财源、收入、理财方式。Tài Bạch Cung主星不同，赚钱方式各异：Tử Vi在财主官财，Vũ Khúc在财主商财，Thái Âm在财主田宅财，Cự Môn在财主口才财。',
        },
        {
          id: 'qs-2-2',
          idx: 2,
          text: 'Tài Bạch CungHóa Lộc入命，主财源广进；Tài Bạch CungHóa Kỵ，主财来财去；Tài Bạch Cung见Lộc Tồn，主稳定积累；Tài Bạch Cung遇空劫，主财耗虚名。',
        },
      ],
    },
    {
      title: '十二宫论·Quan Lộc Cung',
      subtitle: '事业之根',
      paragraphs: [
        {
          id: 'qs-3-1',
          idx: 1,
          text: 'Quan Lộc Cung主事业、地位、社会成就。Quan Lộc Cung主星不同，事业方向各异：Tử Vi在官宜大平台高位，Thái Dương在官宜公务名声，Vũ Khúc在官宜金融实业，Liêm Trinh在官宜文武兼备。',
        },
        {
          id: 'qs-3-2',
          idx: 2,
          text: 'Quan Lộc CungHóa Quyền入命，主能独当一面；Hóa Lộc入官，主财从职业来；Hóa Kỵ入官，主职场波折。',
        },
      ],
    },
    {
      title: '十二宫论·Phu Thê Cung',
      subtitle: '配偶气场',
      paragraphs: [
        {
          id: 'qs-4-1',
          idx: 1,
          text: 'Phu Thê Cung主配偶气质、婚姻状态。Phu Thê CungTử Vi主配偶端庄威权，宜迟婚；Phu Thê CungTham Lang主配偶多情，桃花重；Phu Thê CungThiên Lương主配偶成熟稳重，年长。',
        },
        {
          id: 'qs-4-2',
          idx: 2,
          text: 'Phu Thê CungHóa Kỵ冲命，主婚姻多波折。Phu Thê Cung见六煞，需特别注意感情之磨砺。Phu Thê Cung见六吉，主配偶贵人。',
        },
      ],
    },
    {
      title: '四化论',
      subtitle: 'Hóa LộcHóa QuyềnHóa KhoaHóa Kỵ',
      paragraphs: [
        {
          id: 'qs-5-1',
          idx: 1,
          text: '四化为命盘之精华——Hóa Lộc主财、Hóa Quyền主势、Hóa Khoa主名、Hóa Kỵ主病。四化所在宫位，决定一生重大事件之节点。',
        },
        {
          id: 'qs-5-2',
          idx: 2,
          text: '生年四化为本命四化，永远固定；倪师强调四化星不动，只看大限流年走到何处。北派飞星派之自化、宫干飞化、来因宫等，倪师不主张使用。',
        },
        {
          id: 'qs-5-3',
          idx: 3,
          text: 'Hóa Lộc入命三方四正：财源稳定，缘分广，能力可变现。Hóa Lộc入夫妻：婚姻甜蜜。Hóa Lộc入官禄：事业财源相应。',
        },
        {
          id: 'qs-5-4',
          idx: 4,
          text: 'Hóa Kỵ入命三方四正：一生有深刻功课，宜面对而非逃避。Hóa Kỵ入夫妻：婚姻多磨砺。Hóa Kỵ入官禄：事业多波折，但磨练后反成专业人才。',
        },
      ],
    },
    {
      title: '机月同梁格',
      subtitle: '稳定累积之命',
      paragraphs: [
        {
          id: 'qs-6-1',
          idx: 1,
          text: 'Thiên CơThái ÂmThiên ĐồngThiên Lương四星齐入命三方四正，称机月同梁格。文质彬彬、聪慧善谋，最适合公职、学术、文艺、医疗、服务等需稳定累积的行业。',
        },
        {
          id: 'qs-6-2',
          idx: 2,
          text: '机月同梁作吏人——古云此格者宜担任公职、行政文书工作，安稳一生。再会昌曲Hóa Khoa，主名声远播。最忌煞星过多，则反主多变难安。',
        },
      ],
    },
    {
      title: '双禄朝垣格',
      subtitle: '富比陶朱',
      paragraphs: [
        {
          id: 'qs-7-1',
          idx: 1,
          text: 'Hóa Lộc与Lộc Tồn同会Mệnh Cung三方四正，称双禄朝垣格。古云"双禄朝垣，富比陶朱"，主一生不愁财，多有正财横财兼得。',
        },
        {
          id: 'qs-7-2',
          idx: 2,
          text: '双禄朝垣最忌空劫——空劫一冲，则双禄成虚名。需见Tả PhụHữu Bật或Văn XươngVăn Khúc，方为正格。',
        },
      ],
    },
  ],
};
