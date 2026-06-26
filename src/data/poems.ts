// AI读书吧 — 古诗数据
// 1-6年级必背古诗（V4原型扩展版）

export interface Poem {
  id: string;
  title: string;
  author: string;
  dynasty: string;
  preview: string;
  pinyin: string;
  content: string;
  translation?: string;
}

export interface GradePoems {
  [grade: string]: Poem[];
}

export const poems: GradePoems = {
  '一年级上册': [
    {
      id: 'yonge',
      title: '咏鹅',
      author: '骆宾王',
      dynasty: '唐',
      preview: '鹅，鹅，鹅，曲项向天歌。',
      pinyin: 'é é é，qū xiàng xiàng tiān gē',
      content: '鹅，鹅，鹅，\n曲项向天歌。\n白毛浮绿水，\n红掌拨清波。',
      translation: '鹅鹅鹅，弯着脖子朝天唱歌。白色的羽毛浮在绿水上，红色的脚掌拨弄着清澈的水波。',
    },
    {
      id: 'minnong',
      title: '悯农（其二）',
      author: '李绅',
      dynasty: '唐',
      preview: '锄禾日当午，汗滴禾下土。',
      pinyin: 'chú hé rì dāng wǔ，hàn dī hé xià tǔ',
      content: '锄禾日当午，汗滴禾下土。\n谁知盘中餐，粒粒皆辛苦。',
      translation: '农民在正午的烈日下锄地，汗水滴落在禾苗下的泥土里。有谁知道碗中的饭食，每一粒都凝聚着农民的辛苦。',
    },
    {
      id: 'huapi',
      title: '画',
      author: '王维',
      dynasty: '唐',
      preview: '远看山有色，近听水无声。',
      pinyin: 'yuǎn kàn shān yǒu sè，jìn tīng shuǐ wú shēng',
      content: '远看山有色，近听水无声。\n春去花还在，人来鸟不惊。',
      translation: '远远望去山峦色彩鲜明，走近了却听不到流水的声音。春天过去了花儿还在开放，人走近了鸟儿也不会受惊。原来这是一幅画！',
    },
  ],
  '一年级下册': [
    {
      id: 'chunxiao',
      title: '春晓',
      author: '孟浩然',
      dynasty: '唐',
      preview: '春眠不觉晓，处处闻啼鸟。',
      pinyin: 'chūn mián bù jué xiǎo，chù chù wén tí niǎo',
      content: '春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。',
      translation: '春天睡觉不知不觉天就亮了，到处都能听到鸟儿的叫声。昨夜听到风雨的声音，不知道花儿被吹落了多少。',
    },
    {
      id: 'jingyesi',
      title: '静夜思',
      author: '李白',
      dynasty: '唐',
      preview: '床前明月光，疑是地上霜。',
      pinyin: 'chuáng qián míng yuè guāng，yí shì dì shàng shuāng',
      content: '床前明月光，疑是地上霜。\n举头望明月，低头思故乡。',
      translation: '床前一片明亮的月光，好像是铺在地上的白霜。抬起头来望着天上的明月，不由得低下头思念起故乡。',
    },
    {
      id: 'xiaochi',
      title: '小池',
      author: '杨万里',
      dynasty: '宋',
      preview: '泉眼无声惜细流，树阴照水爱晴柔。',
      pinyin: 'quán yǎn wú shēng xī xì liú',
      content: '泉眼无声惜细流，树阴照水爱晴柔。\n小荷才露尖尖角，早有蜻蜓立上头。',
      translation: '泉眼悄无声息是因为珍惜细细的水流，树荫映照在水面上是喜欢晴日的柔和风光。嫩嫩的荷叶刚刚露出尖尖的角，早就有蜻蜓飞来停在上面了。',
    },
  ],
  '二年级上册': [
    {
      id: 'dengguanquelou',
      title: '登鹳雀楼',
      author: '王之涣',
      dynasty: '唐',
      preview: '白日依山尽，黄河入海流。',
      pinyin: 'bái rì yī shān jìn，huáng hé rù hǎi liú',
      content: '白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。',
      translation: '太阳依傍着山峦慢慢落下去了，黄河奔腾着流向大海。想要看到更远的风景，就要再登上更高的一层楼。',
    },
    {
      id: 'wanglushan',
      title: '望庐山瀑布',
      author: '李白',
      dynasty: '唐',
      preview: '日照香炉生紫烟，遥看瀑布挂前川。',
      pinyin: 'rì zhào xiāng lú shēng zǐ yān',
      content: '日照香炉生紫烟，遥看瀑布挂前川。\n飞流直下三千尺，疑是银河落九天。',
      translation: '阳光照射在香炉峰上，升起了紫色的烟雾。远远望去，瀑布好像挂在山前。飞速流淌的水流直泻下来有三千尺那么高，让人怀疑是银河从九天之上落了下来。',
    },
  ],
  '二年级下册': [
    {
      id: 'cunju',
      title: '村居',
      author: '高鼎',
      dynasty: '清',
      preview: '草长莺飞二月天，拂堤杨柳醉春烟。',
      pinyin: 'cǎo zhǎng yīng fēi èr yuè tiān',
      content: '草长莺飞二月天，拂堤杨柳醉春烟。\n儿童散学归来早，忙趁东风放纸鸢。',
      translation: '农历二月，青草生长，黄莺飞舞，杨柳的枝条轻拂着河堤，好像沉醉在春天的烟雾中。小孩子们放学后早早地回到家里，急忙趁着东风放起了风筝。',
    },
  ],
  '三年级上册': [
    {
      id: 'shanxing',
      title: '山行',
      author: '杜牧',
      dynasty: '唐',
      preview: '远上寒山石径斜，白云生处有人家。',
      pinyin: 'yuǎn shàng hán shān shí jìng xiá',
      content: '远上寒山石径斜，白云生处有人家。\n停车坐爱枫林晚，霜叶红于二月花。',
      translation: '沿着弯弯曲曲的小路上山，白云升腾的地方隐约有人家居住。停下车来是因为喜爱傍晚的枫林景色，经霜的枫叶比二月的鲜花还要红艳。',
    },
  ],
  '三年级下册': [
    {
      id: 'yinsong',
      title: '咏柳',
      author: '贺知章',
      dynasty: '唐',
      preview: '碧玉妆成一树高，万条垂下绿丝绦。',
      pinyin: 'bì yù zhuāng chéng yī shù gāo',
      content: '碧玉妆成一树高，万条垂下绿丝绦。\n不知细叶谁裁出，二月春风似剪刀。',
      translation: '高高的柳树像是用碧玉装饰而成，千万条柳枝像绿色的丝带一样垂下来。不知道这细细的柳叶是谁裁剪出来的，原来是二月里的春风，它就像一把神奇的剪刀。',
    },
  ],
};

// 获取所有年级列表
export function getGradeNames(): string[] {
  return Object.keys(poems);
}

// 获取所有古诗（扁平化）
export function getAllPoems(): Poem[] {
  return Object.values(poems).flat();
}

// 根据ID获取古诗
export function getPoemById(id: string): Poem | undefined {
  return getAllPoems().find((p) => p.id === id);
}
