import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Recordings from "./Recordings";
import { createPageMetadata } from "../data/site";

export const metadata = createPageMetadata({
  title: "Seminars",
  description: "Online audiology seminar recordings and hearing-science learning resources from HK Audiology Group.",
  path: "/seminars/",
});

export default function Seminars() {
  const seminars = [
    {
      episode: "第三期",
      title: "线上听力学研讨会第三期",
      speakers: [
        "郑慧丽：哪些因素会阻碍中国老年人验配助听器",
        "莫昌耿：从健康不平等理论模型的视角以探讨听力健康不平等的现象"
      ],
      bvid: "BV1Fu4m137LC",
      url: "https://www.bilibili.com/video/BV1Fu4m137LC/"
    },
    {
      episode: "第四期",
      title: "线上听力学研讨会第四期",
      speakers: [
        "吴梦帆：老年助听器使用者噪声言语识别个体差异研究：从丹麦BEAR项目中机器学习归类的听觉差异出发"
      ],
      bvid: "BV1VJ4m1Y7i9",
      url: "https://www.bilibili.com/video/BV1VJ4m1Y7i9/"
    },
    {
      episode: "第五期",
      title: "线上听力学研讨会第五期",
      speakers: [
        "刘国益：轻微听力损失人群的助听器验配 Fitting Hearing Aids to People With Minimal Hearing Loss"
      ],
      bvid: "BV1Lr421H7hJ",
      url: "https://www.bilibili.com/video/BV1Lr421H7hJ/"
    },
    {
      episode: "第六期",
      title: "线上听力学研讨会第六期",
      speakers: [
        "傅鑫萍：开发一种基于瞳孔测量法的快速听配能测试 Development of a rapid pupillometry-based test of listening effort"
      ],
      bvid: "BV1py421B7CN",
      url: "https://www.bilibili.com/video/BV1py421B7CN/"
    },
    {
      episode: "第七期",
      title: "线上听力学研讨会第七期",
      speakers: [
        "陈源：听觉脑干对复杂声反应在听力障碍评估和应对的潜在作用 The Potential Role of the cABR (Auditory Brainstem Responses to Complex Sounds) in Assessment and Management of Hearing Impairment"
      ],
      bvid: "BV1eK42147nG",
      url: "https://www.bilibili.com/video/BV1eK42147nG/"
    },
    {
      episode: "第八期",
      title: "线上听力学研讨会第八期",
      speakers: [
        "邢立冬生：声学至语义的中间表征解释行为及听皮层对自然声音的响应 Intermediate acoustic-tosemantic representations link behavioral and neural responses to natural sounds"
      ],
      bvid: "BV1Rj421U7o2",
      url: "https://www.bilibili.com/video/BV1Rj421U7o2/"
    },
    {
      episode: "第九期",
      title: "线上听力学研讨会第九期",
      speakers: [
        "许琛：环境噪声如何影响基于智能手机的听力测试（虚拟听力诊所app）How does the ambient noise influence the smartphone-based hearing tests for a Virtual Hearing Clinic?"
      ],
      bvid: "BV1G2421M7V9",
      url: "https://www.bilibili.com/video/BV1G2421M7V9/"
    },
    {
      episode: "第十期",
      title: "线上听力学研讨会第十期",
      speakers: [
        "张丽萍：背景噪声对于言语感知学习的影响 The Influence of the Type of Background Noise on Perceptual Learning of Speech in Noise"
      ],
      bvid: "BV1dx4y1r7nr",
      url: "https://www.bilibili.com/video/BV1dx4y1r7nr/"
    },
    {
      episode: "第十一期",
      title: "线上听力学研讨会第十一期",
      speakers: [
        "张梦超：非创伤性噪声对时域包络处理的影响 Impact of Non-Traumatic Noise Exposure on Temporal Envelope Processing"
      ],
      bvid: "BV1oH4y1L7PV",
      url: "https://www.bilibili.com/video/BV1oH4y1L7PV/"
    },
    {
      episode: "第十二期",
      title: "线上听力学研讨会第十二期",
      speakers: [
        "周雪寒：诊断听觉处理障碍（APD）的首要步骤：通过对正常发育儿童进行研究，探讨听觉处理、语音感知、语言和认知系统之间的关系 Understanding listening difficulties in children: Investigating in typically-developing children the relationship between hearing, speech, language, and cognition as a first step to diagnosing APD"
      ],
      bvid: "BV1LZ42117Ry",
      url: "https://www.bilibili.com/video/BV1LZ42117Ry/"
    },
    {
      episode: "第十三期",
      title: "线上听力学研讨会第十三期",
      speakers: [
        "王瀚：分散性注意下对劣化语音的知觉学习 Perceptual learning of degraded speech under divided attention"
      ],
      bvid: "BV19D421P7bS",
      url: "https://www.bilibili.com/video/BV19D421P7bS/"
    },
    {
      episode: "第十四期",
      title: "线上听力学研讨会第十四期",
      speakers: [
        "李家盈博士：人工耳蜗术后粤语-普通话双语儿童的辅音发音研究：解开双语和听力障碍的影响"
      ],
      bvid: "BV1efh6eCEZQ",
      url: "https://www.bilibili.com/video/BV1efh6eCEZQ/"
    },
    {
      episode: "第十五期",
      title: "线上听力学研讨会第十五期",
      speakers: [
        "汪洋博士：认识瞳孔测量：瞳孔测量在听力努力程度及听力疲劳研究中的应用 An Introduction to Pupillometry: Implementation in Listening Effort and Fatigue Research"
      ],
      bvid: "BV1QSa4eKEoH",
      url: "https://www.bilibili.com/video/BV1QSa4eKEoH/"
    },
    {
      episode: "第十六期",
      title: "线上听力学研讨会第十六期",
      speakers: [
        "袁涤博士：人脑可塑性连接失聪儿童的过去和未来 The Plasticity of Human Brain Bridges the Past and Future of Children with Hearing Loss"
      ],
      bvid: "BV1x6Y9zhEkb",
      url: "https://www.bilibili.com/video/BV1x6Y9zhEkb/"
    },
    {
      episode: "第十七期",
      title: "线上听力学研讨会第十七期",
      speakers: [
        "汤平教授：人工耳蜗植入儿童对汉语声调和语调的习得"
      ],
      bvid: "BV1pJnbzREfH",
      url: "https://www.bilibili.com/video/BV1pJnbzREfH/"
    }
  ];

  return (
    <>
      <Link href="/news/" className="nh-back"><ArrowLeft aria-hidden size={16} />News</Link>
      <header className="nh-heading">
        <div>
          <h1>Seminars</h1>
          <p lang="zh">线上听力学研讨会</p>
        </div>
      </header>
      <Recordings seminars={seminars} />
    </>
  );
}
