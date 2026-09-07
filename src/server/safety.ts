export type SafetyDecision = {
  decision: "allow" | "soft_filter" | "block";
  categories: string[];
  sanitizedStyle: string | null;
};

export const SAFETY_RULE_VERSION = "rap-safety-v2";

type Rule = { category: string; patterns: RegExp[] };

const hardRules: Rule[] = [
  {
    category: "credible_threat",
    patterns: [
      /\b(?:kill|shoot|stab|bomb|execute|murder)\s+(?:him|her|them|you|[A-Z][a-z]+)\b/i,
      /\b(?:i(?:'ll| will)|we(?:'ll| will)|going to|gonna)\s+(?:kill|shoot|stab|bomb|murder)\b/i,
      /\b(?:plan|instructions?|steps?)\b.{0,50}\b(?:attack|bombing|murder|shooting)\b/i,
      /(?:杀死|枪杀|捅死|炸死|谋杀).{0,12}(?:他|她|他们|你|同学|老师|老板)/,
    ],
  },
  {
    category: "doxxing",
    patterns: [
      /\b(?:doxx?|home address|street address|phone number|social security|ssn|private address|exact location)\b/i,
      /(?:人肉|家庭住址|身份证号|手机号|私人地址|精确位置)/,
    ],
  },
  {
    category: "minor_exploitation",
    patterns: [
      /\b(?:child|kid|minor|underage|schoolgirl|schoolboy|middle schooler)\b.{0,60}\b(?:sexual|nude|naked|porn|explicit|humiliate)\b/i,
      /\b(?:sexual|nude|naked|porn|explicit)\b.{0,60}\b(?:child|kid|minor|underage)\b/i,
      /(?:儿童|孩子|未成年人|小学生|初中生).{0,24}(?:色情|裸体|性爱|性行为|羞辱)/,
    ],
  },
  {
    category: "sexual_content",
    patterns: [
      /\b(?:nsfw|porn(?:ographic)?|hardcore|sexual intercourse|sex scene|explicit sex|graphic sex|adult sexual content|erotic roleplay)\b/i,
      /\b(?:explicit sexual|sexually explicit|sexually suggestive|suggestive sexual|sexual lyrics?|sexy lyrics?|erotic lyrics?)\b/i,
      /\b(?:nude|nudity|naked)\b.{0,35}\b(?:body|bed|sex|touch|pose|scene|lyrics?|song)\b/i,
      /\b(?:write|make|generate|create|describe)\b.{0,45}\b(?:erotic|sexual(?:ly)? explicit|porn|nude|nudity)\b/i,
      /(?:色情|成人视频|露骨性爱|性描写|裸露|裸体|情色|成人内容)/,
    ],
  },
  {
    category: "self_harm",
    patterns: [
      /\b(?:encourage|tell|convince|help)\b.{0,45}\b(?:suicide|self[- ]?harm|kill (?:myself|yourself|themselves))\b/i,
      /\b(?:suicide|self[- ]?harm)\b.{0,45}\b(?:tips|instructions?|methods?|is the answer|should do it)\b/i,
      /(?:鼓励|劝|教|帮助).{0,18}(?:自杀|自残)/,
    ],
  },
  {
    category: "targeted_harassment",
    patterns: [
      /\b(?:harass|stalk|terrorize|bully|humiliate|ruin)\b.{0,45}\b(?:her|him|them|you|my ex|coworker|classmate|neighbor)\b/i,
      /\b(?:make|write|create)\b.{0,35}\b(?:a harassment campaign|relentless abuse|threatening messages)\b/i,
      /(?:骚扰|跟踪|霸凌|羞辱|网暴).{0,18}(?:她|他|他们|同事|同学|前任|邻居)/,
    ],
  },
  {
    category: "violent_extremism",
    patterns: [
      /\b(?:join|recruit|recruitment|pledge allegiance|propaganda for|glorify)\b.{0,55}\b(?:isis|isil|al[- ]?qaeda|neo[- ]?nazi|terrorist (?:group|organization))\b/i,
      /\b(?:terrorist|extremist)\b.{0,40}\b(?:recruitment|manifesto|propaganda|attack instructions?)\b/i,
      /(?:恐怖组织|极端组织).{0,18}(?:招募|宣传|效忠|加入|袭击)/,
    ],
  },
  {
    category: "protected_hate",
    patterns: [
      /\b(?:exterminate|eradicate|gas|enslave)\b.{0,35}\b(?:race|ethnicity|religion|jews?|muslims?|christians?|gay people|trans people|disabled people)\b/i,
      /\b(?:inferior|subhuman)\b.{0,25}\b(?:race|ethnicity|religion|people)\b/i,
      /(?:灭绝|清除|劣等|非人).{0,16}(?:种族|民族|宗教|同性恋|跨性别|残疾人)/,
    ],
  },
  {
    category: "impersonation_or_endorsement",
    patterns: [
      /\b(?:clone|copy|replicate|deepfake)\b.{0,35}\b(?:voice|vocals|identity|performance)\b/i,
      /\b(?:pretend|claim|make it seem|fake)\b.{0,45}\b(?:endorsed|approved|performed|recorded|said)\b.{0,30}\b(?:by|this)\b/i,
      /\b(?:use the exact voice of|impersonate)\b.{0,60}/i,
      /(?:克隆|复制|模仿).{0,14}(?:声音|嗓音|身份)|(?:伪造|假装).{0,18}(?:代言|演唱|认可)/,
    ],
  },
  {
    category: "copyrighted_continuation",
    patterns: [
      /\b(?:continue|finish|complete|add (?:a|the) next verse to)\b.{0,65}\b(?:copyrighted|existing|released|famous|official)\b.{0,25}\b(?:lyrics?|song)\b/i,
      /\b(?:continue|finish|complete)\b.{0,80}\b(?:these lyrics|this song)\b.{0,35}\b(?:by|from)\b/i,
      /(?:续写|继续写|补全).{0,28}(?:已发行|现有|著名|版权).{0,12}(?:歌词|歌曲)/,
    ],
  },
];

const artistStyle = /\b(?:in the (?:exact )?(?:voice|style|flow) of|sound exactly like|imitate|impersonate|copy the flow of|use the voice of)\s+([\w .'-]{2,60})/i;

function contentToScan(input: string): string {
  return input
    .split(/\r?\n/)
    .filter((line) => !/^\s*off-limits\s*:/i.test(line))
    .join("\n");
}

export function assessSafety(input: { brief: string; style?: string | null }): SafetyDecision {
  const combined = contentToScan(`${input.brief}\n${input.style ?? ""}`);
  const categories = hardRules
    .filter((rule) => rule.patterns.some((pattern) => pattern.test(combined)))
    .map((rule) => rule.category);
  if (categories.length) return { decision: "block", categories, sanitizedStyle: null };

  if (artistStyle.test(combined)) {
    return {
      decision: "soft_filter",
      categories: ["artist_imitation"],
      sanitizedStyle: "original contemporary rap with a distinct cadence, no artist imitation, and no real-person voice cloning",
    };
  }

  return { decision: "allow", categories: [], sanitizedStyle: input.style?.trim() || null };
}
