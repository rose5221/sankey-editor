export const SAMPLE_LIST = [
  { key: 'crowd', name: '人群桑基图', desc: '人群画像 → 需求偏好 → 体验价值（杂志风）' },
  { key: 'park', name: '园区客流分析', desc: '来源 → 出行方式 → 去向 → 总量' },
  { key: 'energy', name: '能源生产与消费', desc: '一次能源 → 转换 → 终端消费' },
  { key: 'funding', name: '资金流向', desc: '资金来源 → 用途 → 预期产出' },
  { key: 'custom', name: '空白画布', desc: '从零开始搭建' }
];

export const SAMPLES = {
  crowd: {
    "title": "人群桑基图",
    "subtitle": "线上线下综合调研，数据样本全面 · 单位：%（占总体样本）",
    "nodes": [
      {
        "id": "a1",
        "name": "青年",
        "sub": "Youth · 19-44"
      },
      {
        "id": "a2",
        "name": "中年",
        "sub": "Middle-aged · 45-60"
      },
      {
        "id": "a3",
        "name": "老年",
        "sub": "Elderly · 61+"
      },
      {
        "id": "a4",
        "name": "青少年",
        "sub": "Teens · 3-18"
      },
      {
        "id": "m1",
        "name": "徒步空间",
        "sub": "Hiking Space"
      },
      {
        "id": "m2",
        "name": "观鸟栈道",
        "sub": "Birding Boardwalk"
      },
      {
        "id": "m3",
        "name": "情绪关怀",
        "sub": "Emotional Care"
      },
      {
        "id": "m4",
        "name": "安全优先",
        "sub": "Safety First"
      },
      {
        "id": "m5",
        "name": "户外露营",
        "sub": "Camping"
      },
      {
        "id": "m6",
        "name": "荒野寻宝打卡",
        "sub": "Wilderness Quest"
      },
      {
        "id": "m7",
        "name": "休息设施",
        "sub": "Rest Facilities"
      },
      {
        "id": "m8",
        "name": "独特荒野",
        "sub": "Unique Wilderness"
      },
      {
        "id": "m9",
        "name": "轻越野跑",
        "sub": "Trail Running"
      },
      {
        "id": "m10",
        "name": "科技感知",
        "sub": "Tech Perception"
      },
      {
        "id": "m11",
        "name": "便捷通行",
        "sub": "Accessible Transit"
      },
      {
        "id": "m12",
        "name": "科普教育",
        "sub": "Science Education"
      },
      {
        "id": "m13",
        "name": "缺乏归属感",
        "sub": "Lack of Belonging"
      },
      {
        "id": "m14",
        "name": "趣味互动",
        "sub": "Fun Interaction"
      },
      {
        "id": "m15",
        "name": "风景打卡点",
        "sub": "Scenic Photo Spots"
      },
      {
        "id": "m16",
        "name": "便民休憩设施",
        "sub": "Public Rest Areas"
      },
      {
        "id": "m17",
        "name": "优美绿化",
        "sub": "Beautiful Greenery"
      },
      {
        "id": "m18",
        "name": "安静场所",
        "sub": "Quiet Places"
      },
      {
        "id": "m19",
        "name": "无障碍设施",
        "sub": "Barrier-free Access"
      },
      {
        "id": "m20",
        "name": "娱乐设施",
        "sub": "Entertainment"
      },
      {
        "id": "b1",
        "name": "活力运动",
        "sub": "Sports"
      },
      {
        "id": "b2",
        "name": "人性关怀",
        "sub": "Humanized"
      },
      {
        "id": "b3",
        "name": "文化印记",
        "sub": "Cultures"
      },
      {
        "id": "b4",
        "name": "绿意公园",
        "sub": "Green Park"
      }
    ],
    "links": [
      {
        "id": "cl1",
        "source": "a1",
        "target": "m1",
        "value": 5
      },
      {
        "id": "cl2",
        "source": "a1",
        "target": "m2",
        "value": 2
      },
      {
        "id": "cl3",
        "source": "a1",
        "target": "m3",
        "value": 3
      },
      {
        "id": "cl4",
        "source": "a1",
        "target": "m4",
        "value": 2.5
      },
      {
        "id": "cl5",
        "source": "a1",
        "target": "m5",
        "value": 4.5
      },
      {
        "id": "cl6",
        "source": "a1",
        "target": "m6",
        "value": 3.5
      },
      {
        "id": "cl7",
        "source": "a1",
        "target": "m7",
        "value": 1.5
      },
      {
        "id": "cl8",
        "source": "a1",
        "target": "m8",
        "value": 2.5
      },
      {
        "id": "cl9",
        "source": "a1",
        "target": "m9",
        "value": 5
      },
      {
        "id": "cl10",
        "source": "a1",
        "target": "m10",
        "value": 3
      },
      {
        "id": "cl11",
        "source": "a1",
        "target": "m11",
        "value": 2
      },
      {
        "id": "cl12",
        "source": "a1",
        "target": "m12",
        "value": 2
      },
      {
        "id": "cl13",
        "source": "a1",
        "target": "m13",
        "value": 1
      },
      {
        "id": "cl14",
        "source": "a1",
        "target": "m14",
        "value": 2
      },
      {
        "id": "cl15",
        "source": "a1",
        "target": "m15",
        "value": 6.5
      },
      {
        "id": "cl16",
        "source": "a1",
        "target": "m16",
        "value": 1.5
      },
      {
        "id": "cl17",
        "source": "a1",
        "target": "m17",
        "value": 2.5
      },
      {
        "id": "cl18",
        "source": "a1",
        "target": "m18",
        "value": 1.5
      },
      {
        "id": "cl19",
        "source": "a1",
        "target": "m19",
        "value": 0.5
      },
      {
        "id": "cl20",
        "source": "a1",
        "target": "m20",
        "value": 2
      },
      {
        "id": "cl21",
        "source": "a2",
        "target": "m1",
        "value": 1
      },
      {
        "id": "cl22",
        "source": "a2",
        "target": "m2",
        "value": 1.5
      },
      {
        "id": "cl23",
        "source": "a2",
        "target": "m3",
        "value": 1
      },
      {
        "id": "cl24",
        "source": "a2",
        "target": "m4",
        "value": 1
      },
      {
        "id": "cl25",
        "source": "a2",
        "target": "m5",
        "value": 0.8
      },
      {
        "id": "cl26",
        "source": "a2",
        "target": "m6",
        "value": 0.5
      },
      {
        "id": "cl27",
        "source": "a2",
        "target": "m7",
        "value": 1
      },
      {
        "id": "cl28",
        "source": "a2",
        "target": "m8",
        "value": 0.8
      },
      {
        "id": "cl29",
        "source": "a2",
        "target": "m9",
        "value": 1
      },
      {
        "id": "cl30",
        "source": "a2",
        "target": "m10",
        "value": 0.5
      },
      {
        "id": "cl31",
        "source": "a2",
        "target": "m11",
        "value": 0.8
      },
      {
        "id": "cl32",
        "source": "a2",
        "target": "m12",
        "value": 1
      },
      {
        "id": "cl33",
        "source": "a2",
        "target": "m13",
        "value": 0.5
      },
      {
        "id": "cl34",
        "source": "a2",
        "target": "m14",
        "value": 0.6
      },
      {
        "id": "cl35",
        "source": "a2",
        "target": "m15",
        "value": 1.5
      },
      {
        "id": "cl36",
        "source": "a2",
        "target": "m16",
        "value": 1
      },
      {
        "id": "cl37",
        "source": "a2",
        "target": "m17",
        "value": 1.2
      },
      {
        "id": "cl38",
        "source": "a2",
        "target": "m18",
        "value": 1.5
      },
      {
        "id": "cl39",
        "source": "a2",
        "target": "m19",
        "value": 0.5
      },
      {
        "id": "cl40",
        "source": "a2",
        "target": "m20",
        "value": 1
      },
      {
        "id": "cl41",
        "source": "a3",
        "target": "m1",
        "value": 1.5
      },
      {
        "id": "cl42",
        "source": "a3",
        "target": "m2",
        "value": 1.2
      },
      {
        "id": "cl43",
        "source": "a3",
        "target": "m3",
        "value": 0.5
      },
      {
        "id": "cl44",
        "source": "a3",
        "target": "m4",
        "value": 1
      },
      {
        "id": "cl45",
        "source": "a3",
        "target": "m5",
        "value": 0.4
      },
      {
        "id": "cl46",
        "source": "a3",
        "target": "m6",
        "value": 0.6
      },
      {
        "id": "cl47",
        "source": "a3",
        "target": "m7",
        "value": 1.2
      },
      {
        "id": "cl48",
        "source": "a3",
        "target": "m8",
        "value": 0.5
      },
      {
        "id": "cl49",
        "source": "a3",
        "target": "m9",
        "value": 0.5
      },
      {
        "id": "cl50",
        "source": "a3",
        "target": "m10",
        "value": 0.3
      },
      {
        "id": "cl51",
        "source": "a3",
        "target": "m11",
        "value": 1
      },
      {
        "id": "cl52",
        "source": "a3",
        "target": "m12",
        "value": 1.2
      },
      {
        "id": "cl53",
        "source": "a3",
        "target": "m13",
        "value": 1
      },
      {
        "id": "cl54",
        "source": "a3",
        "target": "m14",
        "value": 0.2
      },
      {
        "id": "cl55",
        "source": "a3",
        "target": "m15",
        "value": 0.6
      },
      {
        "id": "cl56",
        "source": "a3",
        "target": "m16",
        "value": 1.2
      },
      {
        "id": "cl57",
        "source": "a3",
        "target": "m17",
        "value": 1
      },
      {
        "id": "cl58",
        "source": "a3",
        "target": "m18",
        "value": 1.8
      },
      {
        "id": "cl59",
        "source": "a3",
        "target": "m19",
        "value": 1.8
      },
      {
        "id": "cl60",
        "source": "a3",
        "target": "m20",
        "value": 1
      },
      {
        "id": "cl61",
        "source": "a4",
        "target": "m1",
        "value": 0.5
      },
      {
        "id": "cl62",
        "source": "a4",
        "target": "m2",
        "value": 0.3
      },
      {
        "id": "cl63",
        "source": "a4",
        "target": "m3",
        "value": 0.5
      },
      {
        "id": "cl64",
        "source": "a4",
        "target": "m4",
        "value": 0.5
      },
      {
        "id": "cl65",
        "source": "a4",
        "target": "m5",
        "value": 0.3
      },
      {
        "id": "cl66",
        "source": "a4",
        "target": "m6",
        "value": 0.4
      },
      {
        "id": "cl67",
        "source": "a4",
        "target": "m7",
        "value": 0.3
      },
      {
        "id": "cl68",
        "source": "a4",
        "target": "m8",
        "value": 0.2
      },
      {
        "id": "cl69",
        "source": "a4",
        "target": "m9",
        "value": 0.5
      },
      {
        "id": "cl70",
        "source": "a4",
        "target": "m10",
        "value": 0.2
      },
      {
        "id": "cl71",
        "source": "a4",
        "target": "m11",
        "value": 0.2
      },
      {
        "id": "cl72",
        "source": "a4",
        "target": "m12",
        "value": 0.8
      },
      {
        "id": "cl73",
        "source": "a4",
        "target": "m13",
        "value": 0.5
      },
      {
        "id": "cl74",
        "source": "a4",
        "target": "m14",
        "value": 0.2
      },
      {
        "id": "cl75",
        "source": "a4",
        "target": "m15",
        "value": 0.4
      },
      {
        "id": "cl76",
        "source": "a4",
        "target": "m16",
        "value": 0.3
      },
      {
        "id": "cl77",
        "source": "a4",
        "target": "m17",
        "value": 0.3
      },
      {
        "id": "cl78",
        "source": "a4",
        "target": "m18",
        "value": 0.2
      },
      {
        "id": "cl79",
        "source": "a4",
        "target": "m19",
        "value": 0.2
      },
      {
        "id": "cl80",
        "source": "a4",
        "target": "m20",
        "value": 2
      },
      {
        "id": "cl81",
        "source": "m1",
        "target": "b1",
        "value": 8.0
      },
      {
        "id": "cl82",
        "source": "m2",
        "target": "b4",
        "value": 5.0
      },
      {
        "id": "cl83",
        "source": "m3",
        "target": "b2",
        "value": 5.0
      },
      {
        "id": "cl84",
        "source": "m4",
        "target": "b2",
        "value": 5.0
      },
      {
        "id": "cl85",
        "source": "m5",
        "target": "b1",
        "value": 6.0
      },
      {
        "id": "cl86",
        "source": "m6",
        "target": "b3",
        "value": 5.0
      },
      {
        "id": "cl87",
        "source": "m7",
        "target": "b2",
        "value": 4.0
      },
      {
        "id": "cl88",
        "source": "m8",
        "target": "b4",
        "value": 4.0
      },
      {
        "id": "cl89",
        "source": "m9",
        "target": "b1",
        "value": 7.0
      },
      {
        "id": "cl90",
        "source": "m10",
        "target": "b3",
        "value": 4.0
      },
      {
        "id": "cl91",
        "source": "m11",
        "target": "b2",
        "value": 4.0
      },
      {
        "id": "cl92",
        "source": "m12",
        "target": "b3",
        "value": 5.0
      },
      {
        "id": "cl93",
        "source": "m13",
        "target": "b2",
        "value": 3.0
      },
      {
        "id": "cl94",
        "source": "m14",
        "target": "b3",
        "value": 3.0000000000000004
      },
      {
        "id": "cl95",
        "source": "m15",
        "target": "b3",
        "value": 9.0
      },
      {
        "id": "cl96",
        "source": "m16",
        "target": "b2",
        "value": 4.0
      },
      {
        "id": "cl97",
        "source": "m17",
        "target": "b4",
        "value": 5.0
      },
      {
        "id": "cl98",
        "source": "m18",
        "target": "b4",
        "value": 5.0
      },
      {
        "id": "cl99",
        "source": "m19",
        "target": "b2",
        "value": 3.0
      },
      {
        "id": "cl100",
        "source": "m20",
        "target": "b1",
        "value": 6
      }
    ],
    "options": {
      "theme": "editorial",
      "colorMode": "depth",
      "labelStyle": "block",
      "labelMode": "percentColumn",
      "showSub": true,
      "gradient": true,
      "linkOpacity": 0.68,
      "fontSize": 11,
      "nodeWidth": 14,
      "nodePadding": 6,
      "iterations": 0,
      "manualOrder": true,
      "curve": "bump",
      "align": "justify"
    }
  },

  park: {
    title: '园区客流来源与去向',
    subtitle: '示例数据 · 单位：人次 / 日',
    options: {
      theme: 'editorial',
      colorMode: 'depth',
      labelStyle: 'block',
      labelMode: 'percentColumn',
      showSub: true,
      gradient: true,
      linkOpacity: 0.6,
      fontSize: 13
    },
    nodes: [
      { id: 'n1', name: '本地居民', sub: 'Local Residents' },
      { id: 'n2', name: '园区员工', sub: 'Park Staff' },
      { id: 'n3', name: '访客客户', sub: 'Visitors' },
      { id: 'n4', name: '在校学生', sub: 'Students' },
      { id: 'n5', name: '驾车到达', sub: 'By Car' },
      { id: 'n6', name: '地铁换乘', sub: 'Metro Transfer' },
      { id: 'n7', name: '公交到达', sub: 'By Bus' },
      { id: 'n8', name: '骑行步行', sub: 'Bike / Walk' },
      { id: 'n9', name: '办公区', sub: 'Office Area' },
      { id: 'n10', name: '研发楼', sub: 'R&D Building' },
      { id: 'n11', name: '配套商业', sub: 'Retail' },
      { id: 'n12', name: '公共活动区', sub: 'Public Activity' },
      { id: 'n13', name: '园区总人流', sub: 'Total Visitors' }
    ],
    links: [
      { id: 'l1', source: 'n1', target: 'n5', value: 320 },
      { id: 'l2', source: 'n1', target: 'n6', value: 180 },
      { id: 'l3', source: 'n1', target: 'n7', value: 90 },
      { id: 'l4', source: 'n1', target: 'n8', value: 140 },
      { id: 'l5', source: 'n2', target: 'n5', value: 260 },
      { id: 'l6', source: 'n2', target: 'n6', value: 410 },
      { id: 'l7', source: 'n2', target: 'n7', value: 120 },
      { id: 'l8', source: 'n2', target: 'n8', value: 70 },
      { id: 'l9', source: 'n3', target: 'n5', value: 95 },
      { id: 'l10', source: 'n3', target: 'n6', value: 60 },
      { id: 'l11', source: 'n3', target: 'n7', value: 35 },
      { id: 'l12', source: 'n3', target: 'n8', value: 15 },
      { id: 'l13', source: 'n4', target: 'n5', value: 20 },
      { id: 'l14', source: 'n4', target: 'n6', value: 85 },
      { id: 'l15', source: 'n4', target: 'n7', value: 45 },
      { id: 'l16', source: 'n4', target: 'n8', value: 35 },
      { id: 'l17', source: 'n5', target: 'n9', value: 300 },
      { id: 'l18', source: 'n5', target: 'n10', value: 180 },
      { id: 'l19', source: 'n5', target: 'n11', value: 160 },
      { id: 'l20', source: 'n5', target: 'n12', value: 55 },
      { id: 'l21', source: 'n6', target: 'n9', value: 330 },
      { id: 'l22', source: 'n6', target: 'n10', value: 220 },
      { id: 'l23', source: 'n6', target: 'n11', value: 120 },
      { id: 'l24', source: 'n6', target: 'n12', value: 65 },
      { id: 'l25', source: 'n7', target: 'n9', value: 95 },
      { id: 'l26', source: 'n7', target: 'n10', value: 75 },
      { id: 'l27', source: 'n7', target: 'n11', value: 85 },
      { id: 'l28', source: 'n7', target: 'n12', value: 35 },
      { id: 'l29', source: 'n8', target: 'n9', value: 35 },
      { id: 'l30', source: 'n8', target: 'n10', value: 45 },
      { id: 'l31', source: 'n8', target: 'n11', value: 40 },
      { id: 'l32', source: 'n8', target: 'n12', value: 140 },
      { id: 'l33', source: 'n9', target: 'n13', value: 760 },
      { id: 'l34', source: 'n10', target: 'n13', value: 520 },
      { id: 'l35', source: 'n11', target: 'n13', value: 405 },
      { id: 'l36', source: 'n12', target: 'n13', value: 295 }
    ]
  },

  energy: {
    title: '能源生产与消费流向',
    subtitle: '示例数据 · 单位：PJ',
    nodes: [
      { id: 'e1', name: '煤炭' },
      { id: 'e2', name: '天然气' },
      { id: 'e3', name: '石油' },
      { id: 'e4', name: '核能' },
      { id: 'e5', name: '风电' },
      { id: 'e6', name: '光伏' },
      { id: 'e7', name: '生物质' },
      { id: 'e8', name: '发电' },
      { id: 'e9', name: '供热' },
      { id: 'e10', name: '交通燃料' },
      { id: 'e11', name: '工业直用' },
      { id: 'e12', name: '工业用电' },
      { id: 'e13', name: '居民用电' },
      { id: 'e14', name: '商业用电' },
      { id: 'e15', name: '交通电气化' },
      { id: 'e16', name: '电力损耗' },
      { id: 'e17', name: '居民供热' },
      { id: 'e18', name: '工业供热' },
      { id: 'e19', name: '商业供热' },
      { id: 'e20', name: '公路交通' },
      { id: 'e21', name: '航空运输' },
      { id: 'e22', name: '船舶运输' },
      { id: 'e23', name: '工业直用能' }
    ],
    links: [
      { id: 'el1', source: 'e1', target: 'e8', value: 620 },
      { id: 'el2', source: 'e1', target: 'e9', value: 240 },
      { id: 'el3', source: 'e1', target: 'e11', value: 140 },
      { id: 'el4', source: 'e2', target: 'e8', value: 220 },
      { id: 'el5', source: 'e2', target: 'e9', value: 330 },
      { id: 'el6', source: 'e2', target: 'e11', value: 150 },
      { id: 'el7', source: 'e3', target: 'e8', value: 60 },
      { id: 'el8', source: 'e3', target: 'e10', value: 700 },
      { id: 'el9', source: 'e3', target: 'e11', value: 140 },
      { id: 'el10', source: 'e4', target: 'e8', value: 580 },
      { id: 'el11', source: 'e5', target: 'e8', value: 250 },
      { id: 'el12', source: 'e6', target: 'e8', value: 150 },
      { id: 'el13', source: 'e7', target: 'e8', value: 30 },
      { id: 'el14', source: 'e7', target: 'e9', value: 30 },
      { id: 'el15', source: 'e8', target: 'e12', value: 700 },
      { id: 'el16', source: 'e8', target: 'e13', value: 480 },
      { id: 'el17', source: 'e8', target: 'e14', value: 530 },
      { id: 'el18', source: 'e8', target: 'e15', value: 100 },
      { id: 'el19', source: 'e8', target: 'e16', value: 100 },
      { id: 'el20', source: 'e9', target: 'e17', value: 320 },
      { id: 'el21', source: 'e9', target: 'e18', value: 180 },
      { id: 'el22', source: 'e9', target: 'e19', value: 100 },
      { id: 'el23', source: 'e10', target: 'e20', value: 480 },
      { id: 'el24', source: 'e10', target: 'e21', value: 150 },
      { id: 'el25', source: 'e10', target: 'e22', value: 70 },
      { id: 'el26', source: 'e11', target: 'e23', value: 430 }
    ]
  },

  funding: {
    title: '资金来源与用途',
    subtitle: '示例数据 · 单位：万元',
    nodes: [
      { id: 'f1', name: '经营收入' },
      { id: 'f2', name: '融资' },
      { id: 'f3', name: '政府补贴' },
      { id: 'f4', name: '外部投资' },
      { id: 'f5', name: '研发投入' },
      { id: 'f6', name: '市场推广' },
      { id: 'f7', name: '人员薪酬' },
      { id: 'f8', name: '设备采购' },
      { id: 'f9', name: '储备金' },
      { id: 'f10', name: '新产品' },
      { id: 'f11', name: '新客户' },
      { id: 'f12', name: '新团队' },
      { id: 'f13', name: '新产能' },
      { id: 'f14', name: '现金储备' }
    ],
    links: [
      { id: 'fl1', source: 'f1', target: 'f5', value: 180 },
      { id: 'fl2', source: 'f1', target: 'f6', value: 90 },
      { id: 'fl3', source: 'f1', target: 'f7', value: 150 },
      { id: 'fl4', source: 'f1', target: 'f8', value: 50 },
      { id: 'fl5', source: 'f1', target: 'f9', value: 30 },
      { id: 'fl6', source: 'f2', target: 'f5', value: 110 },
      { id: 'fl7', source: 'f2', target: 'f7', value: 90 },
      { id: 'fl8', source: 'f2', target: 'f8', value: 70 },
      { id: 'fl9', source: 'f2', target: 'f9', value: 30 },
      { id: 'fl10', source: 'f3', target: 'f5', value: 40 },
      { id: 'fl11', source: 'f3', target: 'f7', value: 40 },
      { id: 'fl12', source: 'f3', target: 'f6', value: 20 },
      { id: 'fl13', source: 'f4', target: 'f6', value: 90 },
      { id: 'fl14', source: 'f4', target: 'f8', value: 30 },
      { id: 'fl15', source: 'f4', target: 'f5', value: 20 },
      { id: 'fl16', source: 'f4', target: 'f9', value: 40 },
      { id: 'fl17', source: 'f5', target: 'f10', value: 350 },
      { id: 'fl18', source: 'f6', target: 'f11', value: 200 },
      { id: 'fl19', source: 'f7', target: 'f12', value: 280 },
      { id: 'fl20', source: 'f8', target: 'f13', value: 150 },
      { id: 'fl21', source: 'f9', target: 'f14', value: 100 }
    ]
  },

  custom: {
    title: '',
    subtitle: '',
    nodes: [],
    links: []
  }
};
