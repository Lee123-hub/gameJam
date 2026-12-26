const levels=[
  {
    "id": 1,
    "name": "初次登月",
    "difficulty": "简单",
    "intro": "先让第一艘落地，再学会用卫星养活基地。",
    "tip": "先建两座发射台。卫星入轨后，试着在月亮开始用力时切换发舱。",
    "seconds": 235,
    "landings": 8,
    "sites": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ],
    "economy": {
      "base": 85,
      "stipend": 60,
      "cash": 2200,
      "cool": 6,
      "strongCool": 4
    },
    "moon": {
      "probe": [
        16,
        14,
        12
      ],
      "attack": 17,
      "rest": 15,
      "lightRest": 12,
      "exhaustedRest": 16,
      "fatigueLimit": 13,
      "sweep": null,
      "meteor": null,
      "pursuit": null
    },
    "sequence": [],
    "moves": [
      "普通抓投",
      "单体截击",
      "投石"
    ],
    "defense": {
      "pad": 5,
      "gun": 6
    },
    "layout": [
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot"
    ]
  },
  {
    "id": 2,
    "name": "碎石来信",
    "difficulty": "较易",
    "intro": "一颗球，三块碎片。先替发射台留出炮位。",
    "tip": "试试拦截炮与柔性捕获网。能拦下碎片，回收才有收入。",
    "seconds": 265,
    "landings": 9,
    "sites": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "economy": {
      "base": 85,
      "stipend": 60,
      "cash": 2100,
      "cool": 5,
      "strongCool": 3.5
    },
    "moon": {
      "probe": [
        15,
        13,
        11
      ],
      "attack": 21,
      "rest": 14,
      "lightRest": 10,
      "exhaustedRest": 15,
      "fatigueLimit": 15,
      "sweep": null,
      "meteor": null,
      "pursuit": null
    },
    "sequence": [
      "cluster"
    ],
    "moves": [
      "普通抓投",
      "单体截击",
      "投石",
      "分裂球"
    ],
    "defense": {
      "pad": 5,
      "gun": 6
    },
    "layout": [
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lock"
    ]
  },
  {
    "id": 3,
    "name": "横扫警报",
    "difficulty": "中等",
    "intro": "月亮开始横扫半边天空。发得早，也得落得巧。",
    "tip": "左右分台，给途中的舱留出间隔。取得轨道中继后，双轨在线可将航程缩到 17 秒。",
    "seconds": 300,
    "landings": 12,
    "sites": [
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "economy": {
      "base": 85,
      "stipend": 60,
      "cash": 2000,
      "cool": 4,
      "strongCool": 3
    },
    "moon": {
      "probe": [
        13,
        11,
        9
      ],
      "attack": 22,
      "rest": 11,
      "lightRest": 9,
      "exhaustedRest": 12,
      "fatigueLimit": 17,
      "sweep": 7.6,
      "meteor": null,
      "pursuit": null
    },
    "sequence": [
      "pitch",
      "cluster"
    ],
    "moves": [
      "普通抓投",
      "单体截击",
      "投石",
      "分裂球",
      "S 型球",
      "横扫"
    ],
    "defense": {
      "pad": 5,
      "gun": 6
    },
    "layout": [
      "lock",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lot",
      "lock"
    ]
  },
  {
    "id": 4,
    "name": "流星加班",
    "difficulty": "较难",
    "intro": "流星会同时落向三处，高速直球只给一次短促的预警。",
    "tip": "把防区放在常遭袭击的台前，留一笔重建经费。",
    "seconds": 320,
    "landings": 14,
    "sites": [
      2,
      3,
      4,
      5,
      7
    ],
    "economy": {
      "base": 85,
      "stipend": 60,
      "cash": 1850,
      "cool": 4,
      "strongCool": 2.5
    },
    "moon": {
      "probe": [
        12,
        10,
        8
      ],
      "attack": 24,
      "rest": 10,
      "lightRest": 7,
      "exhaustedRest": 11,
      "fatigueLimit": 19,
      "sweep": 7.6,
      "meteor": 12,
      "pursuit": null
    },
    "sequence": [
      "cluster",
      "fast",
      "pitch"
    ],
    "moves": [
      "普通抓投",
      "单体截击",
      "投石",
      "分裂球",
      "S 型球",
      "横扫",
      "高速直球",
      "流星"
    ],
    "defense": {
      "pad": 5,
      "gun": 6
    },
    "layout": [
      "lock",
      "lot",
      "lot",
      "lot",
      "lot",
      "lock",
      "lot",
      "lock"
    ]
  },
  {
    "id": 5,
    "name": "月面总攻",
    "difficulty": "困难",
    "intro": "空地紧张，月亮还会在强攻末段补一次追击。",
    "tip": "观察疲劳和追击预兆，分批点火。优先重建还能赶上下一批发射的台。",
    "seconds": 350,
    "landings": 16,
    "sites": [
      2,
      4,
      5,
      7
    ],
    "economy": {
      "base": 85,
      "stipend": 60,
      "cash": 1800,
      "cool": 4,
      "strongCool": 2.5
    },
    "moon": {
      "probe": [
        12,
        10,
        8
      ],
      "attack": 25,
      "rest": 9,
      "lightRest": 7,
      "exhaustedRest": 11,
      "fatigueLimit": 19,
      "sweep": 7,
      "meteor": 11.5,
      "pursuit": 18
    },
    "sequence": [
      "fast",
      "pitch",
      "cluster"
    ],
    "moves": [
      "普通抓投",
      "单体截击",
      "投石",
      "分裂球",
      "S 型球",
      "横扫",
      "高速直球",
      "流星",
      "追击"
    ],
    "defense": {
      "pad": 5,
      "gun": 6
    },
    "layout": [
      "lock",
      "lot",
      "lock",
      "lot",
      "lot",
      "lock",
      "lot",
      "lock"
    ]
  }
];
