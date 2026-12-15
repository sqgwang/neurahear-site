"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { themes } from "./themes";
import styles from "./study.module.css";

const t = {
  zh: {
    back: "研究方向",
    title: "中国医院听力师职业现状研究",
    desc: "我们访谈了 33 位医院听力师，了解他们的临床职责、职业认同与发展前景。",
    authors: "王尚齐郭，王静雯，牟珂奇，莫昌耿，赵铖，赵航，郗昕，赵非，左汶奇",
    totalRespondents: "受访者总数",
    avgDuration: "平均访谈时长",
    minutes: "分钟",
    genderDist: "性别分布",
    female: "女性",
    male: "男性",
    eduDist: "学历分布",
    phd: "博士 (PhD)",
    msc: "硕士 (MSc)",
    bsc: "本科 (BSc)",
    associate: "专科 (Associate)",
    avgAge: "平均年龄",
    ageUnit: "岁",
    range: "范围",
    avgExp: "平均工龄",
    expUnit: "年",
    incomeDist: "月收入分布 (CNY)",
    income1: "1.5万 - 2万+",
    income2: "1万 - 1.5万",
    income3: "5千 - 1万",
    income4: "5千以下",
    income5: "未透露/兼职",
    mapTitle: "受访者所在省市",
    findingsTitle: "访谈发现",
    files: "文件",
    refs: "编码参考点",
    codesTitle: "编码"
  },
  en: {
    back: "Research",
    title: "Hospital audiologists in China",
    desc: "We interviewed 33 hospital audiologists about their clinical responsibilities, professional identity and career prospects.",
    authors: "Shangqiguo Wang, Jingwen Wang, Keqi Mu, Changgeng Mo, Cheng Zhao, Hang Zhao, Xin Xi, Fei Zhao, Wenqi Zuo",
    totalRespondents: "Participants",
    avgDuration: "Mean interview length",
    minutes: "minutes",
    genderDist: "Gender",
    female: "Female",
    male: "Male",
    eduDist: "Education",
    phd: "PhD",
    msc: "Master (MSc)",
    bsc: "Bachelor (BSc)",
    associate: "Associate Degree",
    avgAge: "Mean age",
    ageUnit: "years",
    range: "Range",
    avgExp: "Mean experience",
    expUnit: "years",
    incomeDist: "Monthly Income (CNY)",
    income1: "15k - 20k+",
    income2: "10k - 15k",
    income3: "5k - 10k",
    income4: "Below 5k",
    income5: "Undisclosed/Part-time",
    mapTitle: "Provinces and municipalities",
    findingsTitle: "Interview findings",
    files: "Files",
    refs: "References",
    codesTitle: "Codes"
  }
};

const regions = {
  en: "Beijing, Shanghai, Chongqing, Zhejiang, Shandong, Henan, Shaanxi, Guangdong, Shanxi, Anhui and Jiangsu",
  zh: "北京、上海、重庆、浙江、山东、河南、陕西、广东、山西、安徽、江苏",
};

export default function HearingHealthcareChina() {
  const [lang, setLang] = useState<"en" | "zh">("en");
  const label = t[lang];
  const summary = [
    [label.totalRespondents, "33"],
    [label.avgDuration, "40 " + label.minutes],
    [label.avgAge, "35.4 " + label.ageUnit, "24–57"],
    [label.avgExp, "11.2 " + label.expUnit, "1–34"],
  ];
  const characteristics = [
    { title: label.genderDist, entries: [[label.female, 25], [label.male, 8]] },
    { title: label.eduDist, entries: [[label.phd, 3], [label.msc, 18], [label.bsc, 10], [label.associate, 2]] },
    { title: label.incomeDist, entries: [[label.income1, 10], [label.income2, 9], [label.income3, 10], [label.income4, 1], [label.income5, 3]] },
  ] as const;
  return (
    <article className={styles.study} lang={lang}>
      <div className={styles.top}>
        <Link href="/projects/" className="nh-link"><ArrowLeft aria-hidden size={16} />{label.back}</Link>
        <div className="nh-tabs" role="group" aria-label="Language">
          <button lang="en" type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
          <button lang="zh" type="button" aria-pressed={lang === "zh"} onClick={() => setLang("zh")}>中文</button>
        </div>
      </div>
      <h1>{label.title}</h1>
      <p className={styles.authors}>{label.authors}</p>
      <p className="nh-lead">{label.desc}</p>

      <dl className={styles.summary}>
        {summary.map(([name, value, range]) => <div key={name}>
          <dt>{name}</dt><dd>{value}{range && <small>{label.range}: {range}</small>}</dd>
        </div>)}
      </dl>
      <details className="nh-disclosure">
        <summary>{lang === "en" ? "Participant characteristics" : "受访者基本情况"}<ChevronDown size={19} aria-hidden /></summary>
        <div className={styles.demographics}>
          {characteristics.map(({ title, entries }) => <div key={title}>
            <h3>{title}</h3>
            <dl>{entries.map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{count} ({Math.round(count / 33 * 100)}%)</dd></div>)}</dl>
          </div>)}
          <div><h3>{label.mapTitle}</h3><p>{regions[lang]}</p></div>
        </div>
      </details>

      <section>
        <div className="nh-section-head"><h2>{label.findingsTitle}</h2></div>
        {themes[lang].map(theme => <details key={theme.id} className="nh-disclosure">
          <summary>
            <span className={styles.number}>{String(theme.id).padStart(2, "0")}</span>
            <span>{theme.fullTitle}</span>
            <ChevronDown size={20} aria-hidden />
          </summary>
          <div className={styles.theme}>
            <p>{theme.description}</p>
            <p className={styles.counts}>{label.files}: {theme.files} · {label.refs}: {theme.refs}</p>
            {theme.subthemes.map(sub => <details key={sub.title} className="nh-disclosure">
              <summary>{sub.title}<ChevronDown size={17} aria-hidden /></summary>
              <div>
                <p className={styles.counts}>{label.files}: {sub.files} · {label.refs}: {sub.refs}</p>
                <table>
                  <thead><tr><th>{label.codesTitle}</th><th>{label.files}</th><th>{label.refs}</th></tr></thead>
                  <tbody>{sub.codes.map(code => <tr key={code.text}><th scope="row">{code.text}</th><td>{code.files}</td><td>{code.refs}</td></tr>)}</tbody>
                </table>
              </div>
            </details>)}
          </div>
        </details>)}
      </section>
    </article>
  );
}
