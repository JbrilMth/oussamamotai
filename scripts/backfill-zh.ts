import { loadProjectEnv } from "./load-env";
import { getDatabaseConfig, getRawDb, runMigrations } from "../lib/db/client";

loadProjectEnv();

const SITE_SETTINGS_ZH = {
  role_zh: "全栈 Web 开发者",
  headline_zh: "我从实际使用场景出发，开发网站、电商店铺和业务平台。",
  bio_zh:
    "我是 Oussama 莫泰，一名全栈 Web 开发者。我负责从界面到后端和数据库的开发，项目涵盖网站、电商店铺和定制平台。计算机科学背景和国际贸易实践让我习惯先了解业务、用户和日常流程，再决定如何把项目做出来。",
  education_note_zh: "曾就读于浙江工业大学计算机科学与技术专业。",
  portrait_alt_zh: "身着黑色西装与领带的 Oussama 莫泰 人像",
};

const PROJECT_ZH_BACKFILL: Record<
  string,
  {
    summary_zh: string;
    description_zh: string;
    highlights_zh: string[];
    alt_zh: string;
  }
> = {
  "chuan-lux": {
    summary_zh: "为四款高端女装打造的杂志风格电商店铺。",
    description_zh:
      "Between Banks 将系列大片、系列浏览、单品详情和品牌专栏融入同一个女装电商体验。",
    highlights_zh: ["系列浏览", "单品详情", "品牌专栏", "收藏单品"],
    alt_zh:
      "Chuān LUX 女装电商店铺首页截图，展示晚霞游船大片与系列导航栏",
  },
  "oxabm-eu": {
    summary_zh:
      "以海岸风格针织服饰为主题的电商网站，兼顾杂志式首页和清晰的商品目录。",
    description_zh:
      "Atlantic Standard 集合四种针织款式和十二种配色，支持分类浏览，并设有 Field Notes 品牌专栏。",
    highlights_zh: ["按类别浏览", "十二种配色", "单品详情", "Field Notes 专栏"],
    alt_zh:
      "OXABM-EU 海岸风格针织服饰电商首页截图，两位模特走在海边步道上，底部饰有醒目白色品牌标题",
  },
  "shui-hao": {
    summary_zh: "以四款果味汽水为主角的品牌网站，访客可自由搭配六罐组合。",
    description_zh:
      "Shui Hao 通过鲜明的产品视觉、口味介绍和互动式六罐选配，引导访客了解整个系列。",
    highlights_zh: ["口味一览", "主题首页", "六罐自由搭配"],
    alt_zh:
      "Shui Hao 鲜明粉色汽水品牌网站首页截图，展示西柚汽水倾倒画面、大号标题与六罐选配入口",
  },
  "dian-mo": {
    summary_zh: "为一款哑光黑电动越野摩托车打造的单品展示网站。",
    description_zh:
      "网站以骑行影像开场，呈现整车外观和产品细节，并提供清晰的咨询入口。",
    highlights_zh: ["单品展示首页", "车型介绍", "在线咨询"],
    alt_zh:
      "Dian Mo 电动越野摩托车官网首页截图，左侧为大号品牌标题与探索按钮，右侧为佩戴头盔的骑手与整车",
  },
  "re-cha": {
    summary_zh: "展示三款调配茶和一套入门试饮组合的茶饮电商网站。",
    description_zh:
      "Rè chá 用包装配色区分茶款，结合风味说明和冲泡指南，帮助访客找到适合自己的茶。",
    highlights_zh: ["筛选茶款", "试饮组合", "品鉴指南", "购物袋收藏"],
    alt_zh:
      "Rè chá 茶饮电商首页截图，左侧为品牌主张与选购按钮，右侧展示三款彩色茶叶袋与冲泡好的热茶",
  },
};

async function main() {
  const config = getDatabaseConfig();
  console.log(`Running idempotent zh-CN backfill on ${config.dialect}...`);
  const db = getRawDb();

  try {
    await runMigrations(db);
    const now = new Date().toISOString();

    const settingsRow = await db.queryOne<{
      role_zh: string | null;
      headline_zh: string | null;
      bio_zh: string | null;
      education_note_zh: string | null;
      portrait_alt_zh: string | null;
    }>(
      `SELECT role_zh, headline_zh, bio_zh, education_note_zh, portrait_alt_zh
       FROM site_settings WHERE id = $1`,
      ["default"]
    );

    if (settingsRow) {
      await db.execute(
        `UPDATE site_settings
         SET role_zh = COALESCE(NULLIF(role_zh, ''), $1),
             headline_zh = COALESCE(NULLIF(headline_zh, ''), $2),
             bio_zh = COALESCE(NULLIF(bio_zh, ''), $3),
             education_note_zh = COALESCE(NULLIF(education_note_zh, ''), $4),
             portrait_alt_zh = COALESCE(NULLIF(portrait_alt_zh, ''), $5),
             updated_at = $6
         WHERE id = $7`,
        [
          SITE_SETTINGS_ZH.role_zh,
          SITE_SETTINGS_ZH.headline_zh,
          SITE_SETTINGS_ZH.bio_zh,
          SITE_SETTINGS_ZH.education_note_zh,
          SITE_SETTINGS_ZH.portrait_alt_zh,
          now,
          "default",
        ]
      );
      console.log("Site settings zh-CN backfill checked/applied.");
    }

    let updated = 0;
    let skipped = 0;

    for (const [slug, zh] of Object.entries(PROJECT_ZH_BACKFILL)) {
      const row = await db.queryOne<{
        id: string;
        summary_zh: string | null;
        description_zh: string | null;
        highlights_zh_json: string | null;
        alt_zh: string | null;
      }>(
        `SELECT id, summary_zh, description_zh, highlights_zh_json, alt_zh
         FROM projects
         WHERE seed_key = $1 OR slug = $2`,
        [slug, slug]
      );

      if (!row) {
        skipped += 1;
        continue;
      }

      const nextSummaryZh = row.summary_zh?.trim() || zh.summary_zh;
      const nextDescriptionZh = row.description_zh?.trim() || zh.description_zh;
      const hasHighlightsZh =
        row.highlights_zh_json &&
        row.highlights_zh_json.trim() !== "" &&
        row.highlights_zh_json.trim() !== "[]";
      const nextHighlightsZhJson = hasHighlightsZh
        ? row.highlights_zh_json
        : JSON.stringify(zh.highlights_zh);
      const nextAltZh = row.alt_zh?.trim() || zh.alt_zh;

      const changed =
        nextSummaryZh !== (row.summary_zh ?? "") ||
        nextDescriptionZh !== (row.description_zh ?? "") ||
        nextHighlightsZhJson !== (row.highlights_zh_json ?? "[]") ||
        nextAltZh !== (row.alt_zh ?? "");

      if (!changed) {
        skipped += 1;
        continue;
      }

      await db.execute(
        `UPDATE projects
         SET summary_zh = $1,
             description_zh = $2,
             highlights_zh_json = $3,
             alt_zh = $4,
             updated_at = $5
         WHERE id = $6`,
        [
          nextSummaryZh,
          nextDescriptionZh,
          nextHighlightsZhJson,
          nextAltZh,
          now,
          row.id,
        ]
      );
      updated += 1;
      console.log(`Backfilled zh-CN for project: ${slug}`);
    }

    console.log(
      `zh-CN backfill complete: updated=${updated}, unchanged/skipped=${skipped}`
    );
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
