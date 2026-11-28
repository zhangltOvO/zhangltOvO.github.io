window.SITE_DATA = {
  site: {
    title: "郑州上街中铝产业园绿色改造方案",
    subtitle: "2026 年全国青少年科学研究探究建模能力大赛 · 项目资料站",
    team: "互通首创",
    members: "靳桐（总体梳理与完善报告）｜李武燊（实地调研与日志整理）｜张乐天（项目思路与方案组织）",
    school: "郑州市第二高级中学 · 高中组 · 科学与工程创新实践"
  },

  /* 文档清单：后台新增/替换文件后，在此维护对应元数据即可自动出现在主界面 */
  docs: [
    {
      id: "shenbao",
      title: "大赛申报书",
      file: "files/shenbao.pdf",
      type: "pdf",
      date: "2026-11-06",
      desc: "2026 年全国青少年科学研究探究建模能力大赛申报书",
      summary: "项目基本信息、研究背景与选题依据、研究方案与预期成果的正式申报材料。"
    },
    {
      id: "report",
      title: "研究报告",
      file: "files/report.pdf",
      type: "pdf",
      date: "2026-11-06",
      desc: "郑州上街中铝产业园绿色改造方案 · 研究报告",
      summary: "围绕废水梯级利用与集中回用、熔炼余热回收与园区热网、铝灰及固废集中资源化三大循环系统，构建产业循环共生链，并给出投资与回收期测算。"
    },
    {
      id: "log",
      title: "科学探究日志",
      file: "files/log.pdf",
      type: "pdf",
      date: "2026-11-06",
      desc: "郑州上街中铝产业园绿色改造方案 · 科学探究日志",
      summary: "记录实地调研、访谈、建模与方案迭代全过程的探究日志。"
    },
    {
      id: "zhanban",
      title: "项目展板",
      file: "files/zhanban.jpg",
      type: "image",
      date: "2026-11-06",
      desc: "项目展板（一图速览）",
      summary: "核心创新点、三大循环系统流程、园区循环共生链与预期指标总览。"
    }
  ],

  /* 预留模块：接入工具后把 status 改为 "ready"、entry 填入链接，即自动成为入口 */
  modules: [
    {
      id: "calc",
      name: "项目数据计算工具",
      status: "pending",
      entry: "",
      note: "预留模块：用于后续接入项目数据计算工具。接入后此卡片将自动变为可点击入口。"
    }
  ]
};
