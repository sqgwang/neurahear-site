interface Code {
  text: string;
  files: number;
  refs: number;
}

interface Subtheme {
  title: string;
  files: number;
  refs: number;
  codes: Code[];
}

interface Theme {
  id: number;
  title: string;
  fullTitle: string;
  description: string;
  files: number;
  refs: number;
  subthemes: Subtheme[];
}

const themesEn: Theme[] = [
  {
    id: 1,
    title: "Clinical Role & Growth",
    fullTitle: "Clinical Role, Authority Limits & Professional Growth",

    description: "Challenges in scope of practice, decision-making authority, and professional development.",
    files: 28,
    refs: 52,
    subthemes: [
      {
        title: "Narrow Scope & Repetitive Work",
        files: 12,
        refs: 18,
        codes: [
          { text: "Narrow scope of practice", files: 5, refs: 8 },
          { text: "Repetitive daily work", files: 4, refs: 6 },
          { text: "Limited participation in hearing care", files: 3, refs: 4 }
        ]
      },
      {
        title: "Lack of Decision Authority",
        files: 8,
        refs: 12,
        codes: [
          { text: "Lack of clinical decision-making authority", files: 5, refs: 7 },
          { text: "Dependent on doctors for diagnosis", files: 3, refs: 5 }
        ]
      },
      {
        title: "Insufficient Clinical Knowledge",
        files: 6,
        refs: 10,
        codes: [
          { text: "Insufficient clinical knowledge", files: 4, refs: 6 },
          { text: "Gap in practical skills", files: 2, refs: 4 }
        ]
      },
      {
        title: "Education-Practice Disconnect",
        files: 10,
        refs: 15,
        codes: [
          { text: "Disconnect between education & practice", files: 6, refs: 9 },
          { text: "Need for research & continuous learning", files: 4, refs: 6 }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Career Path & Certification",
    fullTitle: "Career Path & Certification Bottlenecks",

    description: "Issues with promotion, certification, and policy support.",
    files: 25,
    refs: 48,
    subthemes: [
      {
        title: "Limited Promotion Opportunities",
        files: 10,
        refs: 15,
        codes: [
          { text: "Limited promotion opportunities", files: 6, refs: 9 },
          { text: "Low career ceiling", files: 4, refs: 6 }
        ]
      },
      {
        title: "Lack of Certification",
        files: 8,
        refs: 12,
        codes: [
          { text: "Lack of regulation & industry certification", files: 5, refs: 8 },
          { text: "Unclear professional standards", files: 3, refs: 4 }
        ]
      },
      {
        title: "Need for Policy Support",
        files: 7,
        refs: 11,
        codes: [
          { text: "Need for policy support", files: 4, refs: 6 },
          { text: "Need for audiologist unity", files: 3, refs: 5 }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Recognition & Status",
    fullTitle: "Insufficient Recognition from Hospital & Society",

    description: "Struggles with internal identity, hospital status, and public perception.",
    files: 22,
    refs: 45,
    subthemes: [
      {
        title: "Internal Identity vs. Value",
        files: 8,
        refs: 14,
        codes: [
          { text: "Internal identity vs. relative low value", files: 5, refs: 8 },
          { text: "Self-perception issues", files: 3, refs: 6 }
        ]
      },
      {
        title: "Low Hospital Status",
        files: 7,
        refs: 12,
        codes: [
          { text: "Low status in hospital", files: 4, refs: 7 },
          { text: "High dependence on leadership", files: 3, refs: 5 }
        ]
      },
      {
        title: "Public Misconception",
        files: 7,
        refs: 11,
        codes: [
          { text: "Public misconception", files: 4, refs: 6 },
          { text: "Blurred professional boundaries", files: 3, refs: 5 }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Economic & Life Balance",
    fullTitle: "Balance between Economic & Life Rewards",

    description: "Balancing salary, workload, and family stability.",
    files: 20,
    refs: 40,
    subthemes: [
      {
        title: "Salary vs. Workload",
        files: 10,
        refs: 18,
        codes: [
          { text: "Salary matches workload & value creation", files: 6, refs: 10 },
          { text: "Work intensity issues", files: 4, refs: 8 }
        ]
      },
      {
        title: "Family & Stability",
        files: 8,
        refs: 14,
        codes: [
          { text: "Family & stability advantages", files: 5, refs: 9 },
          { text: "Job security", files: 3, refs: 5 }
        ]
      }
    ]
  },
  {
    id: 5,
    title: "Future Prospects",
    fullTitle: "Challenges & Future Prospects",

    description: "Expectations for industry development, regional differences, and supply-demand.",
    files: 22,
    refs: 41,
    subthemes: [
      {
        title: "Regional Inequality",
        files: 5,
        refs: 6,
        codes: [
          { text: "Audiology development in small hospitals is weak", files: 2, refs: 2 },
          { text: "Regional differences in hearing care", files: 3, refs: 4 }
        ]
      },
      {
        title: "Supply & Demand",
        files: 6,
        refs: 8,
        codes: [
          { text: "High demand for hearing services", files: 3, refs: 4 },
          { text: "Shortage of qualified professionals", files: 3, refs: 4 }
        ]
      },
      {
        title: "Industry Development",
        files: 8,
        refs: 12,
        codes: [
          { text: "Optimism for future development", files: 5, refs: 7 },
          { text: "Technological advancements", files: 3, refs: 5 }
        ]
      }
    ]
  }
];

const themesZh: Theme[] = [
  {
    id: 1,
    title: "临床角色，权限限制与专业成长",
    fullTitle: "临床角色，权限限制与专业成长",

    description: "涉及执业范围、临床决策权以及知识储备不足的挑战。",
    files: 29,
    refs: 113,
    subthemes: [
      {
        title: "职责范围狭窄，工作机械枯燥，只参与听力保健服务的很小一部分",
        files: 27,
        refs: 48,
        codes: [
          { text: "医院听力师的工作内容以只听力前庭测试为主", files: 22, refs: 26 },
          { text: "医院听力师的工作只做听力检查，工作单一，枯燥", files: 5, refs: 5 },
          { text: "医院听力师的工作更像是一个技工，而不是技师，像一个工具", files: 1, refs: 1 },
          { text: "听力师只做听力检查，技术含量有限", files: 1, refs: 1 },
          { text: "听力师只能做听力检查，只是听力保健的部分，无法做到完整的听力保健", files: 3, refs: 3 },
          { text: "国内的是听力技师，不是听力咨询师", files: 1, refs: 2 },
          { text: "希望在未来听力师能参与听力保健服务更多的步骤，而不只是做测试", files: 1, refs: 1 },
          { text: "有些耳鼻喉医生的听力学知识不如听力师", files: 5, refs: 5 },
          { text: "目前医院里不负责助听器验配，康复不能闭环", files: 4, refs: 4 }
        ]
      },
      {
        title: "临床决策权限缺失",
        files: 15,
        refs: 25,
        codes: [
          { text: "听力师在临床上没有决策权，诊断权", files: 12, refs: 19 },
          { text: "如果听力师的权限越多，那么责任也会越多", files: 2, refs: 2 },
          { text: "给听力师诊断权可以增加临床效率", files: 3, refs: 3 },
          { text: "听力师是非医学学位，非医生", files: 1, refs: 1 }
        ]
      },
      {
        title: "临床知识不足",
        files: 7,
        refs: 9,
        codes: [
          { text: "不应该有更多权限在目前的耳鼻喉诊疗体系中，如诊断权限，因为没有相应的能力和知识", files: 2, refs: 2 },
          { text: "临床上听力师知识有限，很难做独立诊断，需要更多知识和其他检查结果", files: 1, refs: 1 },
          { text: "可以把听力学放到硕士阶段，如果要提供高质量的听力保健服务", files: 2, refs: 4 },
          { text: "听力师学历不如医生", files: 1, refs: 1 },
          { text: "整体上医院的工作对学历要求高，但听力师普遍学历不高", files: 1, refs: 1 }
        ]
      },
      {
        title: "教育与临床脱节, 科研与持续学习需求",
        files: 15,
        refs: 31,
        codes: [
          { text: "医院要求科研产出要求越来越高，同时晋升时也需要科研文章", files: 11, refs: 16 },
          { text: "听力学的继续教育不好，学习机会少", files: 1, refs: 2 },
          { text: "听力师要持续学习才能发展", files: 1, refs: 1 },
          { text: "听力师需要不断学习", files: 6, refs: 7 },
          { text: "学校里的教学内容和医院临床的实际工作内容不匹配", files: 4, refs: 4 },
          { text: "想要进修 学习的机会", files: 1, refs: 1 }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "职业路径与认证瓶颈",
    fullTitle: "职业路径与认证瓶颈",

    description: "关于晋升机制、行业认证以及职业规范的问题。",
    files: 29,
    refs: 103,
    subthemes: [
      {
        title: "晋升机会狭窄，职业上限低",
        files: 28,
        refs: 61,
        codes: [
          { text: "医院听力师晋升机会少，相比医生和其他医技人员来说晋升比例小", files: 7, refs: 10 },
          { text: "听力师职业发展上限太低", files: 10, refs: 19 },
          { text: "周围人因为待遇和晋升问题离职", files: 1, refs: 1 },
          { text: "没有听力师的专门的晋升考试，需要考康复师", files: 22, refs: 31 }
        ]
      },
      {
        title: "规范，行业认证缺失",
        files: 19,
        refs: 30,
        codes: [
          { text: "听力师行业需要规范", files: 3, refs: 4 },
          { text: "没有行业和国家的听力师资格考试，认证", files: 12, refs: 16 },
          { text: "目前医院里也有护士或其他非听力专业的人承担听力测试的工作", files: 9, refs: 9 },
          { text: "因为助听器不在医保内，所以不愿意把助听器验配加入日常工作，涉及利益", files: 1, refs: 1 }
        ]
      },
      {
        title: "政策推动需求，听力师需团结",
        files: 7,
        refs: 12,
        codes: [
          { text: "听力师之间要团结以推动行业发展，推动听力师的认证", files: 1, refs: 1 },
          { text: "需要有听力师的协会 而不是耳鼻喉医生主导的协会", files: 1, refs: 1 },
          { text: "需要行业内的领袖去推动政策的改变和去推动听力师的职业发展", files: 7, refs: 10 }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "医院与社会认可不足",
    fullTitle: "医院与社会认可不足",

    description: "在医疗体系内部的地位以及公众对听力师职业的认知偏差。",
    files: 26,
    refs: 71,
    subthemes: [
      {
        title: "内在认同 vs. 相对低价值",
        files: 15,
        refs: 25,
        codes: [
          { text: "临床上会感到被患者尊重，认同", files: 2, refs: 3 },
          { text: "听力师不如医生更有成就感", files: 2, refs: 2 },
          { text: "听力师的临床任务和作用在耳鼻喉科室不重要", files: 1, refs: 4 },
          { text: "听力师的职业价值比不上医生", files: 1, refs: 1 },
          { text: "成为听力师有价值感和认同感", files: 11, refs: 14 },
          { text: "觉得没有价值", files: 1, refs: 1 }
        ]
      },
      {
        title: "医院内地位低，对领导依赖性强",
        files: 19,
        refs: 33,
        codes: [
          { text: "听力师不被医生和医院重视", files: 15, refs: 21 },
          { text: "听力师在耳鼻喉科室地位较低", files: 6, refs: 7 },
          { text: "耳鼻喉科室主任重视与否决定听力师重视与否", files: 4, refs: 5 }
        ]
      },
      {
        title: "公众认知偏差，专业边界模糊",
        files: 8,
        refs: 13,
        codes: [
          { text: "公众，甚至医疗系统对听力师的不了解和误解", files: 5, refs: 9 },
          { text: "家人朋友也不太了解听力师的工作", files: 1, refs: 1 },
          { text: "社会公众对保护听力的宣传不够，相比保护视力", files: 3, refs: 3 }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "经济与生活回报的现实平衡",
    fullTitle: "经济与生活回报的现实平衡",

    description: "薪资待遇、工作强度与职业稳定性之间的权衡。",
    files: 29,
    refs: 112,
    subthemes: [
      {
        title: "薪资水平和工作强度，创造价值基本匹配",
        files: 29,
        refs: 63,
        codes: [
          { text: "医院听力师收入一般", files: 22, refs: 24 },
          { text: "听力师在大医院工作 收入比在在公司工作的同学高", files: 1, refs: 1 },
          { text: "听力师工作强度整体不高", files: 3, refs: 3 },
          { text: "听力师整体上工作压力较小", files: 8, refs: 8 },
          { text: "临床患者投诉有，但可以解决，不是大问题", files: 4, refs: 4 },
          { text: "听力检查收费低，但是有些检查花时间很长，绩效就低", files: 2, refs: 2 },
          { text: "收费低，对科室收入的贡献比医生少", files: 2, refs: 2 },
          { text: "大型医院的工作量大，一般医院的工作量不大", files: 11, refs: 12 },
          { text: "听力师的薪资和工作量，能力，对科室的贡献是相匹配的", files: 2, refs: 2 },
          { text: "在医院里，听力师的工作比医生轻松", files: 4, refs: 5 }
        ]
      },
      {
        title: "家庭与稳定优势",
        files: 22,
        refs: 49,
        codes: [
          { text: "听力师工作强度不大，有时间照顾家庭", files: 4, refs: 4 },
          { text: "听力师的工作没有夜班", files: 8, refs: 10 },
          { text: "在医院工作 社会地位高，工作体面", files: 3, refs: 3 },
          { text: "当年龄增长，有家庭压力时，听力师的收入是偏低的", files: 3, refs: 3 },
          { text: "有编制的听力师岗位稳定，医院工作稳定", files: 6, refs: 8 },
          { text: "觉得听力师的工作更适合女性，或对职业期望值不高的人", files: 9, refs: 16 },
          { text: "听力师适合没有职业野心的人，想躺平的人", files: 5, refs: 5 }
        ]
      }
    ]
  },
  {
    id: 5,
    title: "未来展望",
    fullTitle: "行业挑战与未来展望",

    description: "听力学行业发展、地区差异和人才供需。",
    files: 22,
    refs: 41,
    subthemes: [
      {
        title: "地区差异",
        files: 5,
        refs: 6,
        codes: [
          { text: "小型医院的听力学发展薄弱", files: 2, refs: 2 },
          { text: "小城市的医院缺少设备、相关知识和重视", files: 2, refs: 2 },
          { text: "条件较好的医院目前要求硕士学位", files: 2, refs: 2 }
        ]
      },
      {
        title: "人才供需失衡",
        files: 8,
        refs: 11,
        codes: [
          { text: "开设听力学专业的院校和毕业生增加，但医院的岗位趋于饱和", files: 8, refs: 11 }
        ]
      },
      {
        title: "职业前景的不确定性",
        files: 13,
        refs: 24,
        codes: [
          { text: "人口老龄化会增加对听力师的需求", files: 3, refs: 3 },
          { text: "从业人数有所增加，但总量仍不足", files: 2, refs: 3 },
          { text: "对未来发展乐观", files: 3, refs: 3 },
          { text: "对在医院的发展前景悲观", files: 1, refs: 1 },
          { text: "比几年前更受重视", files: 1, refs: 1 },
          { text: "近年来听力学的临床工作和科研都在发展", files: 7, refs: 10 },
          { text: "考虑过转行", files: 1, refs: 3 }
        ]
      }
    ]
  }
];

export const themes = { en: themesEn, zh: themesZh };
