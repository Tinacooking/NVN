/**
 * lib/ziwei/db-analysis —— （）
 *
 *  14  × 13 （ /  /
 *  / ），、。 SEO
 * 「 + /」（Tử Vi，），
 *  STAR_DB  ——  0 。
 *
 * （、、、），
 *  lib/ziwei  algorithm.ts / patterns.ts / sihua.ts 。
 */

export type TopicKey =
  | 'overview' | 'personality' | 'love' | 'career' | 'wealth' | 'health'
  | 'family' | 'children' | 'move' | 'friends' | 'home' | 'spirit' | 'parents';

// iztro zh-CN ：Mệnh Cung「」，「」，「」 iztro 「」
export const TOPIC_PALACE_NAME: Record<TopicKey, string> = {
  overview:    'Mệnh Cung',
  personality: 'Mệnh Cung',
  love:        '夫妻',
  career:      '官禄',
  wealth:      '财帛',
  health:      '疾厄',
  family:      '兄弟',
  children:    '子女',
  move:        '迁移',
  friends:     '仆役',
  home:        '田宅',
  spirit:      '福德',
  parents:     '父母',
};

export const TOPIC_LABEL: Record<TopicKey, string> = {
  overview:    '命格总览',
  personality: '性格特质',
  love:        '感情婚姻',
  career:      '事业职业',
  wealth:      '财富运势',
  health:      '健康状况',
  family:      '兄弟合伙',
  children:    '子女缘分',
  move:        '迁移外出',
  friends:     '人际贵人',
  home:        '田宅不动产',
  spirit:      '精神福德',
  parents:     '父母长辈',
};

/**
 * （14  × ）——，。
 * ； SEO  `exists=false`  0 ，。
 */
export const STAR_DB: Record<string, unknown> = {};
