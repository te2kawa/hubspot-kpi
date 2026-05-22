export const PIPELINES = [
  { id: '11272060', label: 'SMB Sales', stages: [
    { id: '33356941', label: '1.取引作成' }, { id: '213914220', label: '2.課題特定' },
    { id: '213914221', label: '3.商談者の合意' }, { id: '213914222', label: '4.導入検討' },
    { id: '33356943', label: '5.導入の合意' }, { id: '163640151', label: '6.口頭受注' },
    { id: '33510168', label: '7.申込回収待ち' }, { id: '55737974', label: '受注' },
    { id: '56160664', label: '失注' }, { id: '265717917', label: '保管' }, { id: '124437689', label: 'その他' },
  ]},
  { id: '11268429', label: 'Enterprise Sales', stages: [
    { id: '33353311', label: '取引作成' }, { id: '159367322', label: '商談見極' },
    { id: '159367323', label: '課題の特定' }, { id: '159367324', label: '提案メリット合意' },
    { id: '159367325', label: '稟議承認者の賛同' }, { id: '159367326', label: '社内説得' },
    { id: '159367327', label: '契約合意' }, { id: '159367328', label: '事務処理' },
    { id: '3120184057', label: '申込書回収済' }, { id: '3061117658', label: '受注（社内承認待ち）' },
    { id: '162328972', label: '受注（保存用）' }, { id: '40860249', label: '受注' }, { id: '33353317', label: '失注' },
  ]},
  { id: '11212172', label: 'Global Sales', stages: [
    { id: '33349506', label: 'Initial contact' }, { id: '111906849', label: 'Qualification' },
    { id: '33349508', label: 'Proposal sent' }, { id: '33349512', label: 'Lost' },
    { id: '112969550', label: 'Closed Won' }, { id: '174039148', label: 'Nurturing' },
    { id: '1186146826', label: 'In discussion' },
  ]},
  { id: '1470137040', label: 'Enterprise Upsell', stages: [
    { id: '2360650485', label: '取引作成' }, { id: '2360650486', label: '商談見極' },
    { id: '2360650487', label: '課題の特定' }, { id: '2360650488', label: '提案メリット合意' },
    { id: '2360650489', label: '稟議承認者の賛同' }, { id: '2360651450', label: '社内説得' },
    { id: '2360651451', label: '契約合意' }, { id: '2360651452', label: '事務処理' },
    { id: '3125587648', label: '申込回収済' }, { id: '3060356824', label: '受注（社内承認待ち）' },
    { id: '2360651453', label: '受注（保存用）' }, { id: '2360651457', label: '失注' },
  ]},
  { id: '725701045', label: '製造業_新規取引', stages: [
    { id: '1057825874', label: '取引作成' }, { id: '1057825876', label: '商談' },
    { id: '1057825877', label: '提案' }, { id: '2120264398', label: '失注' },
  ]},
  { id: '20362666', label: 'Global CS', stages: [
    { id: '49680144', label: 'Closed Won' }, { id: '2612276961', label: 'Downsell' }, { id: '49680149', label: 'Closed Lost' },
  ]},
  { id: '20778137', label: 'Alliance Sales', stages: [
    { id: '50140743', label: '商談中' }, { id: '50140744', label: '受注' }, { id: '50140745', label: '失注' },
  ]},
  { id: '11212171', label: 'SMB CS', stages: [
    { id: '37206659', label: '受注' }, { id: '33334707', label: 'CS接触前' }, { id: '33334708', label: 'キックオフ前' },
  ]},
  { id: '85685298', label: 'SMB CS DEN-UP', stages: [
    { id: '159989639', label: 'DEN-UP受注' },
  ]},
]

export const PIPE_MAP = Object.fromEntries(PIPELINES.map(p => [p.id, p.label]))

export const DATE_PROPS = [
  { id: 'closedate', label: 'クローズ日' },
  { id: 'first_meeting_date', label: '初回商談日' },
  { id: 'createdate', label: '作成日' },
  { id: 'notes_last_contacted', label: '最終コンタクト日' },
  { id: 'engagements_last_meeting_booked', label: '最終ミーティング日' },
  { id: 'hs_lastmodifieddate', label: '最終更新日' },
]

export const DATE_LABEL = Object.fromEntries(DATE_PROPS.map(d => [d.id, d.label]))

export const OWNERS = [
  { id: '77489238', name: 'Chris Armstrong' }, { id: '77617484', name: '安富 基貴' },
  { id: '77655296', name: '山﨑 翔太' }, { id: '77661551', name: 'Naoki Atarashi' },
  { id: '78050883', name: 'Nathacha D.' }, { id: '78416203', name: 'Yu Isotani' },
  { id: '78459203', name: '串尾 頌子' }, { id: '78851140', name: '倉田 健太' },
  { id: '79407260', name: 'Yoshiki Kumagae' }, { id: '79461696', name: 'Rungravee S.' },
  { id: '79539490', name: 'Kimiko Yamamoto' }, { id: '79949030', name: 'masami kidera' },
  { id: '80128788', name: 'Hideomi Suzuki' }, { id: '80210532', name: '川島 和弘' },
  { id: '80329709', name: 'Carla Kie' }, { id: '80612500', name: 'Reiko Maeda' },
  { id: '80673577', name: 'Putri Manik' }, { id: '80791551', name: 'Terufumi Watanabe' },
  { id: '81025149', name: 'Chihiro Hoki' }, { id: '81177225', name: '野々山 真里奈' },
  { id: '81336294', name: 'Chrisman M.' }, { id: '81417370', name: 'Kana Igarashi' },
  { id: '81604491', name: 'Niel Christensen' }, { id: '81676936', name: 'Leonard Wijaya' },
  { id: '81680986', name: 'Azumi Tanaka' }, { id: '81830018', name: 'Denny B.' },
  { id: '82140471', name: 'Lidya Agustina' }, { id: '82424521', name: 'rena mizuno' },
  { id: '82426812', name: 'natsuki minegishi' }, { id: '83391564', name: 'Wade Du Preez' },
  { id: '83616554', name: '柳瀬 健一' }, { id: '84084220', name: 'Wanlapha C.' },
  { id: '84087815', name: 'Momoka Kinoto' }, { id: '84088393', name: 'Juli Yashima' },
  { id: '150072203', name: '木村 匠' }, { id: '150072888', name: 'Shinji Ito' },
  { id: '150072898', name: '狩野 光千年' }, { id: '150072926', name: 'Sho Fujita' },
  { id: '150072936', name: 'Hikaru Nagahama' }, { id: '151260761', name: 'Yoshu Urano' },
  { id: '160804136', name: 'Nana Nishikawa' }, { id: '160854751', name: '芦川 佳世' },
  { id: '160869531', name: '杉山 尚史' }, { id: '161306964', name: 'Yu Kawasaki' },
  { id: '161308064', name: '松田 樹弥' }, { id: '161322901', name: '岡本 未世' },
  { id: '161676679', name: '稲葉 崇人' }, { id: '161679040', name: 'Yusuke Koike' },
  { id: '161760272', name: 'David Aregbesola' }, { id: '162026200', name: 'Kaho Takamura' },
  { id: '162125515', name: '岩本 彰子' }, { id: '162140798', name: 'Yuta Okamoto' },
  { id: '162272660', name: 'Koichiro Kato' }, { id: '162272661', name: 'Juri Funatsu' },
  { id: '162382108', name: 'Kannutcha C.' }, { id: '163262102', name: 'ikue hori' },
  { id: '163347134', name: 'Kimie Hirao' }, { id: '163353567', name: 'Ryosuke Onodera' },
  { id: '163650968', name: '岡本 真太朗' }, { id: '163685684', name: 'moe watanabe' },
  { id: '163710082', name: 'Putri Manik A.' }, { id: '163861340', name: 'Settakarn K.' },
  { id: '164246717', name: 'Natsumi Homan' }, { id: '212536915', name: 'Yuko Kiritani' },
  { id: '212872310', name: 'Shogo Atsumi' }, { id: '212875541', name: '川崎 哲平' },
  { id: '230389252', name: '磯井 雄太' }, { id: '416984603', name: '担当者A (416984603)' },
  { id: '1043073123', name: '担当者B (1043073123)' }, { id: '1127524231', name: '担当者C (1127524231)' },
  { id: '1837623136', name: '担当者D (1837623136)' },
]

export const SHEET_ID = '1qIYzqMrmQ6Fxtkeef2bOJ12VQAbptGB5gypjQgW62wY'

export const ANTHROPIC_MODEL = 'claude-sonnet-4-20250514'
export const HUBSPOT_MCP_URL = 'https://mcp.hubspot.com/anthropic'
export const GDRIVE_MCP_URL = 'https://drivemcp.googleapis.com/mcp/v1'
export const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages'
