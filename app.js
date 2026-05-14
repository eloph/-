/* ===================================
   News Studio - 新闻创作工坊
   完整功能 JavaScript
   =================================== */

// ===================================
// 全局状态
// ===================================
let projects = [];
let currentProject = null;
let currentPage = 'home';
let currentInspiration = null;

// 采访状态
let interviewCharacter = null;
let interviewMessages = [];
let openEndedCount = 0;
let closedEndedCount = 0;
let keyInfoRevealed = false;
let interviewEnded = false;

// ===================================
// 知识库数据
// ===================================

// 叙事角度库 (10+)
const narrativeAngles = [
    "从一只猫的视角看每天来投喂的学生，展现人与动物的温情",
    "通过一个老物件（如旧自行车）串联起三代人的故事",
    "以倒计时方式讲述事件发生前24小时内的人物动态",
    "跟随一位普通学生的一整天，记录平凡中的不平凡",
    "对比同一地点过去与现在的照片，讲述时代变迁",
    "从旁观者的视角观察一个群体（如食堂阿姨、保安大叔）",
    "通过采访对象的梦境展开叙述，探讨内心世界",
    "用声音作为主要叙事线索，收集环境音串联故事",
    "从一个小细节（如一本书、一个表情）放大到整个故事",
    "以问答形式推进故事发展，让受访者引导叙事",
    "通过平行剪辑展示两个毫不相关的人物的相似日常",
    "从"缺失"的角度切入，讲述那些没有发生的美好",
    "用儿童的纯真视角解读成年人的复杂世界",
    "聚焦"等待"这个动作，讲述等待中的人生百态",
    "通过一种食物讲述地域文化和人情故事"
];

// 拍摄手法库 (15+)
const shootingTechniques = [
    "开场用大特写拍眼睛，然后慢慢拉到全景",
    "使用手持摄影增加真实感和现场感",
    "利用黄金时段（黄昏）的自然光拍摄温暖画面",
    "通过镜子或玻璃反射拍摄主体，增加层次感",
    "使用延时摄影展现时间的流逝和场景变化",
    "低角度拍摄让人物显得更有力量和威严",
    "俯拍展现场景全貌和人物之间的关系",
    "使用跟随拍摄创造沉浸式体验",
    "固定镜头长时间记录，让画面自己说话",
    "利用框架构图（门框、窗户）增加纵深感",
    "利用阴影制造神秘感和戏剧张力",
    "对称构图营造稳定、庄严的氛围",
    "慢动作强调关键瞬间的情感爆发",
    "快切增加节奏感和青春活力",
    "混合黑白与彩色区分过去与现在",
    "使用航拍展现场景的宏大和壮美",
    "跟拍 POV 视角增加观众代入感",
    "利用粒子效果（如雪花、落叶）增加意境"
];

// 结构模板库 (5+)
const structureTemplates = [
    {
        name: "经典三段式",
        description: "最经典的叙事结构",
        shots: [
            "开场：建立情境，介绍主角和环境",
            "发展：遇到挑战或冲突，情感开始积累",
            "高潮：关键转折点，矛盾爆发或情感顶点",
            "结尾：解决与感悟，留下余韵"
        ]
    },
    {
        name: "环形结构",
        description: "首尾呼应，意味深长",
        shots: [
            "起点：一个有意味的画面或场景开场",
            "发展：故事向前推进，逐渐展开",
            "高潮：矛盾爆发点，情绪最强烈",
            "回环：与起点呼应的画面结束"
        ]
    },
    {
        name: "平行蒙太奇",
        description: "两条线索交织推进",
        shots: [
            "线A：第一条故事线的人物和场景",
            "线B：第二条故事线的人物和场景",
            "交叉：A和B交替出现，节奏加快",
            "汇合：两条线在高潮点交汇"
        ]
    },
    {
        name: "访谈驱动式",
        description: "以采访为核心推动叙事",
        shots: [
            "开场：人物采访引入，设置悬念",
            "展开：配合采访的空镜和资料画面",
            "深入：继续采访，挖掘更多细节",
            "高潮：情感最充沛的采访片段"
        ]
    },
    {
        name: "日记体结构",
        description: "按时间线记录",
        shots: [
            "Day 1：初始状态，展示日常",
            "Day 2/3：变化发生，事情开始不同",
            "Day N：关键事件，故事转折",
            "最后：最终状态，对比与感悟"
        ]
    },
    {
        name: "解谜式结构",
        description: "层层剥开真相",
        shots: [
            "谜面：展示一个有趣或神秘的现象",
            "铺垫：收集线索，逐渐接近真相",
            "反转：意想不到的发现或揭示",
            "真相：谜底揭晓，留下思考"
        ]
    }
];

// 声音/节奏建议库 (10+)
const soundTips = [
    "尝试只用环境音，不加背景音乐，营造真实感",
    "用音乐的节奏引导剪辑的节奏，形成视听统一",
    "在关键点突然静音，制造冲击力和戏剧张力",
    "使用声画对位产生奇妙的效果（如悲伤的画面配欢快的音乐）",
    "让采访对象的声音作为主导，减少配乐干扰",
    "用声音过渡连接不同场景，增强流畅性",
    "加入一些标志性的声音元素，形成记忆点",
    "使用白噪音（如雨声、风声）创造氛围",
    "采访录音保留环境音，增加现场感",
    "结尾用渐弱的音乐留下余韵",
    "重要对话不添加任何配乐，保持纯粹",
    "使用ASMR风格的近距离收音增强沉浸感"
];

// 传播学理论库
const theories = [
    {
        keywords: ["反转", "意外", "震惊", "突然"],
        name: "反转叙事",
        description: "通过设置预期再打破预期，吸引观众注意力。这是短视频常用的爆款公式。"
    },
    {
        keywords: ["符号", "象征", "隐喻", "意象", "画面语言"],
        name: "符号学分析",
        description: "用具体事物象征抽象概念。画面中的每个元素都可能承载象征意义。"
    },
    {
        keywords: ["关注", "议题", "热搜", "讨论"],
        name: "议程设置理论",
        description: "媒体告诉观众该想什么、怎么想。你选择报道什么，就是在设置议程。"
    },
    {
        keywords: ["相信", "信任", "来源", "可靠"],
        name: "可信度理论",
        description: "消息来源的可信度直接影响内容的传播效果。引用权威来源增强说服力。"
    },
    {
        keywords: ["框架", "角度", "立场", "观点"],
        name: "框架理论",
        description: "同样的事实用不同框架呈现，会产生完全不同的效果。记者的框架选择很重要。"
    },
    {
        keywords: ["情感", "感动", "共鸣", "情绪"],
        name: "情感传播",
        description: "情感是最容易传播的内容类型。让人感动的故事往往传播最广。"
    },
    {
        keywords: ["故事", "叙事", "讲述", "讲述者"],
        name: "叙事学",
        description: "好故事有主人公、冲突、解决。一个完整的故事结构能更好地吸引观众。"
    },
    {
        keywords: ["沉默", "留白", "停顿", "空白"],
        name: "沉默的力量",
        description: "有时候不说话比说话更有力量。留白可以给观众思考的空间。"
    }
];

// 伦理提示库
const ethicsTips = [
    "请确认所有被拍摄者都知情同意",
    "避免过度剪辑造成误导",
    "字幕请勿遮挡关键画面信息",
    "引用数据请注明权威来源",
    "保护受访者隐私，可使用化名",
    "匿名信源请注明原因",
    "平衡呈现多方观点",
    "避免煽情化和戏剧化处理",
    "确认事实后再发布",
    "涉及未成年人需格外谨慎"
];

// 主观词库
const subjectiveWords = [
    "竟然", "居然", "令人震惊", "不可思议", "简直",
    "太可怕了", "太棒了", "最", "非常", "特别",
    "极其", "相当", "明显地", "毫无疑问", "显然",
    "令人费解", "匪夷所思", "绝对", "完美", "糟糕"
];

// 5W1H 检测关键词
const fiveW1H = {
    "Who": ["谁", "人物", "主角", "他", "她", "他们", "某人", "负责人", "创始人"],
    "What": ["什么", "事件", "发生", "内容", "事情", "活动", "项目", "产品"],
    "When": ["时间", "时候", "今天", "昨天", "明天", "上周", "下周", "月", "年", "日", "点"],
    "Where": ["地点", "地方", "位置", "在哪里", "这里", "那里", "校园", "学校", "城市", "地区"],
    "Why": ["为什么", "原因", "因为", "目的", "为了", "为了什么", "动机"],
    "How": ["怎么", "如何", "方式", "通过", "怎样", "方法", "过程"]
};

// ===================================
// 采访角色详细配置
// ===================================
const interviewCharacters = [
    {
        id: "whistleblower",
        name: "知情人士",
        avatar: "🕵️",
        description: "知道一些内幕信息，需要你问到点子上才会透露",
        personality: "谨慎、犹豫、但内心渴望被理解",
        background: "在某事件中处于关键位置，对真相有第一手了解",
        keyInfo: "当时现场还有第三方人员在暗中观察，这个人才是关键目击者。",
        keyTriggers: ["为什么", "原因", "真相", "内幕", "到底发生了什么", "还有谁", "关键"],
        responses: {
            greeting: "你好……有什么事吗？",
            default: [
                "这个嘛……我也不太清楚。",
                "你还是问别人吧。",
                "我不想多说这些。",
                "这个问题我不好回答。",
                "你怎么突然问这个？"
            ],
            hesitant: [
                "唉……既然你问得这么直接……",
                "好吧，我可以告诉你一点……",
                "其实这件事没这么简单……"
            ],
            emotion: [
                "想想就心里难受……",
                "我现在心情很复杂。",
                "唉，一言难尽啊。",
                "有时候真想忘掉这些事。",
                "说实话，我也很无奈。"
            ],
            fact: [
                "时间大概是上周三下午。",
                "地点在老教学楼那边。",
                "我记得当时有三个人在场。",
                "持续了大概两个小时左右。",
                "那天下着小雨。"
            ],
            detail: [
                "我看到他们交换了一个眼神。",
                "然后那个人悄悄离开了。",
                "我记得很清楚，是下午三点左右。",
                "声音很轻，但我听到了。"
            ],
            key: "当时现场还有第三方人员在暗中观察，这个人才是关键目击者。我本来不想说的，但你问得这么直接……其实那天的监控录像里能看到一切，但后来被人删掉了。"
        }
    },
    {
        id: "volunteer",
        name: "环保志愿者",
        avatar: "🌱",
        description: "热情开朗，致力于环保事业的大学生志愿者",
        personality: "热情、健谈、有感染力、富有理想主义",
        background: "参与环保活动三年，组织过多次清洁行动",
        keyInfo: "那次在河边救了一只受伤的小鸟，看到它飞走的那一刻就是坚持下去的意义。",
        keyTriggers: ["印象最深", "坚持", "动力", "意义", "难忘", "感动", "收获"],
        responses: {
            greeting: "你好呀！你是来采访的吗？太好了，我有很多故事想分享！",
            default: [
                "哈哈，这个问题有意思！",
                "你想了解哪方面呢？",
                "欢迎你也来体验一下！",
                "这个我很有心得！",
                "问得好！我来详细说说！"
            ],
            emotion: [
                "能为地球做一点事，真的很开心！",
                "虽然累，但看到环境变好就值了！",
                "每次想到这些都很有动力！",
                "和小伙伴们一起努力的感觉太棒了！",
                "看到孩子们的笑脸，我就觉得一切都有意义！"
            ],
            fact: [
                "我们每周六都会组织活动！",
                "已经坚持三年了！",
                "现在加入的人越来越多了！",
                "每次活动大概两三个小时。",
                "我们团队现在有五十多人了！"
            ],
            detail: [
                "最难忘的是那次在河边……",
                "记得第一次参加时，我还什么都不会……",
                "那次我们清理了三袋垃圾！",
                "有个老奶奶特意来感谢我们……",
                "那次活动上了新闻，好多人联系我们！"
            ],
            key: "说到印象最深的事啊……有一次我们在河边清理垃圾，突然发现了一只受伤的小鸟。我们小心翼翼地救了它，照顾了它一周。等它伤好飞走的那一刻，我突然就哭了……那一刻我明白了，这就是我坚持下去的意义。"
        }
    },
    {
        id: "elder",
        name: "社区老人",
        avatar: "👴",
        description: "在社区生活了一辈子的老人，见证了许多变迁",
        personality: "温和、健谈、喜欢回忆过去、感慨万千",
        background: "78岁，在这里住了50多年，经历过社区的各个时期",
        keyInfo: "以前邻里关系特别好，一家做饭全胡同都香！现在啊，各回各家，门一关，谁也不认识谁。",
        keyTriggers: ["以前", "变化", "年轻", "回忆", "过去", "那时候"],
        responses: {
            greeting: "哦哟，年轻人来采访啦？来来来，坐坐坐！",
            default: [
                "慢慢来，不着急。",
                "你想知道什么呀？",
                "现在的年轻人真好啊。",
                "你们这个年代真幸福。",
                "哎，说起来话长啊……"
            ],
            emotion: [
                "现在日子好了，但有时还挺想以前的。",
                "看着这些变化，心里挺感慨的。",
                "人老了就爱回忆过去。",
                "有时候想想，还真是恍如隔世啊。",
                "唉，变化太大了……"
            ],
            fact: [
                "我今年78了，属牛的。",
                "在这里住了50多年了。",
                "以前这一片都是菜地。",
                "这条路以前是土路，一下雨没法走。",
                "那时候哪有什么高楼啊，都是小平房。"
            ],
            detail: [
                "我刚搬来的时候，这条街才几十户人家……",
                "那棵老槐树啊，我小时候就有……",
                "王大爷家的小子在文革时候……",
                "以前供销社还在的时候……",
                "最热闹的是过年的时候……"
            ],
            key: "要说以前啊……那时候邻里关系特别好，一家做饭全胡同都香！谁家做了好吃的，都会给邻居端一碗。现在呢，各回各家，门一关，谁也不认识谁。唉，时代变了……但你说这是好是坏呢？我也说不清。"
        }
    },
    {
        id: "entrepreneur",
        name: "创业者",
        avatar: "💼",
        description: "校园创业者，经历过失败和成功",
        personality: "务实、有魄力、善于总结、偶尔感慨",
        background: "大三开始创业，做过三个项目，目前小有所成",
        keyInfo: "第一个项目失败了，但我从中学到了最重要的一课：不是所有事情努力了就有结果，但放弃就一定没有。",
        keyTriggers: ["失败", "困难", "挫折", "教训", "经验", "学到了", "最难忘"],
        responses: {
            greeting: "你好！听说你想了解创业的事？好啊，我挺乐意分享的。",
            default: [
                "这个问题问得好！",
                "创业者嘛，都这样。",
                "你想听成功的还是失败的？",
                "哈哈，说来话长。",
                "其实没什么秘诀，就是坚持。"
            ],
            emotion: [
                "说实话，那段时间真的很难熬。",
                "有时候半夜醒来，满脑子都是项目的事。",
                "最崩溃的时候想过放弃……",
                "但咬咬牙就挺过来了。",
                "现在想想，都是财富。"
            ],
            fact: [
                "我第一个项目做了八个月。",
                "最惨的时候账上只剩500块。",
                "团队从5个人最后只剩我和另一个。",
                "那段时间每天只睡四五个小时。",
                "前后大概失败了三次吧。"
            ],
            detail: [
                "记得最清楚的是那次……",
                "当时有一个月发不出工资……",
                "最绝望的时候，我一个人在办公室坐了一夜……",
                "后来我学聪明了……",
                "那个教训让我后来少走了很多弯路。"
            ],
            key: "第一个项目失败后，我总结了三天三夜。我学到了最重要的一课：不是所有事情努力了就有结果，但放弃就一定没有。创业最难的不是开始，是撑不下去的时候还能不能坚持。"
        }
    },
    {
        id: "teacher",
        name: "青年教师",
        avatar: "📚",
        description: "刚入职两三年的年轻教师，还在摸索教学之道",
        personality: "认真、有热情、偶尔迷茫、善于反思",
        background: "师范大学毕业，现在教语文，还在适应从学生到老师的转变",
        keyInfo: "第一次站上讲台，紧张得手都在抖。但当我看到孩子们的眼睛，突然就不怕了——他们在等着我带他们看世界。",
        keyTriggers: ["第一次", "学生", "讲台", "教学", "难忘", "困难", "挑战"],
        responses: {
            greeting: "你好！你是记者吗？关于教学的事，我愿意聊聊。",
            default: [
                "教学嘛，每天都有新挑战。",
                "当老师没有想象中那么简单。",
                "孩子们的世界真的很奇妙。",
                "我还在学习怎么当一个好老师。",
                "有时候真的又累又开心。"
            ],
            emotion: [
                "最让我感动的是孩子们的单纯。",
                "有时候他们的一句话能让我高兴一整天。",
                "看到他们进步，比自己成功还开心。",
                "当老师真的需要很大的耐心。",
                "有时候也会怀疑自己……"
            ],
            fact: [
                "我每周要上16节课。",
                "班里有42个学生。",
                "批作业经常批到晚上十点。",
                "我们年级一共有8个班。",
                "学校要求每个月写教学反思。"
            ],
            detail: [
                "印象最深的是那个学生……",
                "第一次开家长会的时候……",
                "那次公开课，我紧张得一晚上没睡着……",
                "最感动的是教师节那天……",
                "有个学生给我写了一封长长的信……"
            ],
            key: "记得第一次站上讲台，我紧张得手都在抖。下面的孩子们都在看着我，有个小女孩还冲我笑了笑。那一刻我突然就不怕了——他们在等着我带他们看世界呢。这件事我一辈子都忘不了。"
        }
    }
];

// ===================================
// 工具函数
// ===================================

function showToast(message, type = 'default') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`;
    
    return date.toLocaleDateString('zh-CN');
}

function saveToStorage() {
    localStorage.setItem('ns_projects', JSON.stringify(projects));
}

function loadFromStorage() {
    const data = localStorage.getItem('ns_projects');
    if (data) {
        projects = JSON.parse(data);
    }
}

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getMultipleRandom(arr, count) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// ===================================
// 路由控制
// ===================================

function navigateTo(page) {
    currentPage = page;
    window.location.hash = page;
    renderPage();
}

function handleHashChange() {
    const hash = window.location.hash.slice(1) || 'home';
    if (['home', 'inspiration', 'script', 'writing', 'interview'].includes(hash)) {
        currentPage = hash;
        renderPage();
    } else {
        navigateTo('home');
    }
}

// ===================================
// 页面渲染
// ===================================

function renderPage() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetPage = document.getElementById(`page-${currentPage}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新导航
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.page === currentPage);
    });
    
    // 根据当前页面渲染内容
    switch(currentPage) {
        case 'home':
            renderHome();
            break;
        case 'inspiration':
            renderInspiration();
            break;
        case 'script':
            renderScript();
            break;
        case 'writing':
            renderWriting();
            break;
        case 'interview':
            renderInterview();
            break;
    }
}

// ===================================
// 首页渲染
// ===================================

function renderHome() {
    const container = document.getElementById('projects-container');
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div class="empty-state animate-fadeInUp">
                <div class="empty-state-icon">📝</div>
                <h3>还没有创作项目</h3>
                <p>点击下方按钮，开启你的第一个新闻创作项目吧！</p>
                <button class="btn btn-primary" onclick="showNewProjectModal()">
                    ✨ 创建新项目
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="projects-grid">
            ${projects.map((project, index) => `
                <div class="project-card animate-fadeInUp" style="animation-delay: ${index * 0.1}s" onclick="openProject('${project.id}')">
                    <div class="project-card-header">
                        <div>
                            <h3>${project.title}</h3>
                            <span class="project-type-badge ${project.type === 'video' ? 'badge-video' : 'badge-text'}">
                                ${project.type === 'video' ? '🎬' : '✍️'} 
                                ${project.type === 'video' ? '短视频' : '图文消息'}
                            </span>
                        </div>
                    </div>
                    <div class="project-card-footer">
                        <span class="project-date">📅 ${formatDate(project.updatedAt)}</span>
                        <button class="delete-btn" onclick="event.stopPropagation(); deleteProject('${project.id}')" title="删除项目">
                            🗑️
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="text-center mt-2">
            <button class="btn btn-secondary" onclick="showNewProjectModal()">
                ➕ 新建项目
            </button>
            <button class="btn btn-outline" onclick="exportData()" style="margin-left: 1rem;">
                📥 导出备份
            </button>
        </div>
    `;
}

// ===================================
// 新建项目
// ===================================

let selectedProjectType = 'video';

function showNewProjectModal() {
    selectedProjectType = 'video';
    document.getElementById('modal-new-project').classList.add('active');
    document.getElementById('project-title-input').value = '';
    document.querySelectorAll('.type-option').forEach(opt => {
        opt.classList.toggle('selected', opt.dataset.type === 'video');
    });
}

function closeNewProjectModal() {
    document.getElementById('modal-new-project').classList.remove('active');
}

function selectProjectType(type) {
    selectedProjectType = type;
    document.querySelectorAll('.type-option').forEach(opt => {
        opt.classList.toggle('selected', opt.dataset.type === type);
    });
}

function createProject() {
    const title = document.getElementById('project-title-input').value.trim();
    
    if (!title) {
        showToast('请输入项目名称！', 'error');
        return;
    }
    
    const project = {
        id: Date.now().toString(),
        type: selectedProjectType,
        title: title,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        inspiration: null,
        script: [{ id: 1, scene: '', dialogue: '', duration: '', notes: '' }],
        article: ''
    };
    
    projects.unshift(project);
    saveToStorage();
    closeNewProjectModal();
    
    currentProject = project;
    showToast('项目创建成功！', 'success');
    
    if (selectedProjectType === 'video') {
        navigateTo('inspiration');
    } else {
        navigateTo('writing');
    }
}

function openProject(id) {
    const project = projects.find(p => p.id === id);
    if (!project) return;
    
    currentProject = project;
    
    if (project.type === 'video') {
        if (project.inspiration) {
            navigateTo('inspiration');
        } else {
            navigateTo('inspiration');
        }
    } else {
        navigateTo('writing');
    }
}

function deleteProject(id) {
    if (!confirm('确定要删除这个项目吗？删除后无法恢复！')) return;
    
    projects = projects.filter(p => p.id !== id);
    saveToStorage();
    
    if (currentProject && currentProject.id === id) {
        currentProject = null;
    }
    
    showToast('项目已删除', 'success');
    renderHome();
}

// ===================================
// 灵感引擎
// ===================================

function renderInspiration() {
    if (!currentProject || currentProject.type !== 'video') {
        navigateTo('home');
        return;
    }
    
    // 如果有已保存的灵感，恢复它
    if (currentProject.inspiration && !currentInspiration) {
        currentInspiration = currentProject.inspiration;
    }
    
    renderInspirationCards();
}

function generateInspiration() {
    const theme = document.getElementById('inspiration-theme').value.trim();
    
    currentInspiration = {
        theme: theme,
        narrativeAngle: getRandomItem(narrativeAngles),
        shootingTechniques: getMultipleRandom(shootingTechniques, 2),
        structure: getRandomItem(structureTemplates),
        soundTip: getRandomItem(soundTips)
    };
    
    renderInspirationCards();
    showToast('灵感已生成！', 'success');
}

function regenerateItem(type) {
    if (!currentInspiration) return;
    
    switch(type) {
        case 'angle':
            currentInspiration.narrativeAngle = getRandomItem(narrativeAngles);
            break;
        case 'technique':
            currentInspiration.shootingTechniques = getMultipleRandom(shootingTechniques, 2);
            break;
        case 'structure':
            currentInspiration.structure = getRandomItem(structureTemplates);
            break;
        case 'sound':
            currentInspiration.soundTip = getRandomItem(soundTips);
            break;
    }
    
    renderInspirationCards();
}

function renderInspirationCards() {
    const container = document.getElementById('inspiration-cards');
    
    if (!currentInspiration) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-state-icon">💡</div>
                <h3>输入你的创作主题</h3>
                <p>在上方输入视频主题，点击"生成灵感"开始创作！</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="inspiration-card animate-fadeInUp">
            <button class="refresh-btn" onclick="regenerateItem('angle')" title="换一个">🔄</button>
            <div class="inspiration-card-header">
                <h3>🎭 叙事角度</h3>
            </div>
            <div class="inspiration-card-content">
                ${currentInspiration.narrativeAngle}
            </div>
        </div>
        
        <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.1s">
            <button class="refresh-btn" onclick="regenerateItem('technique')" title="换一个">🔄</button>
            <div class="inspiration-card-header">
                <h3>📷 拍摄手法</h3>
            </div>
            <div class="inspiration-card-content">
                <ul>
                    ${currentInspiration.shootingTechniques.map(t => `<li>${t}</li>`).join('')}
                </ul>
            </div>
        </div>
        
        <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.2s">
            <button class="refresh-btn" onclick="regenerateItem('structure')" title="换一个">🔄</button>
            <div class="inspiration-card-header">
                <h3>📝 ${currentInspiration.structure.name}</h3>
            </div>
            <div class="inspiration-card-content">
                <p style="margin-bottom: 0.5rem; color: var(--gray);">${currentInspiration.structure.description}</p>
                <ul>
                    ${currentInspiration.structure.shots.map((shot, i) => `<li><strong>镜${i+1}：</strong>${shot}</li>`).join('')}
                </ul>
            </div>
        </div>
        
        <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.3s">
            <button class="refresh-btn" onclick="regenerateItem('sound')" title="换一个">🔄</button>
            <div class="inspiration-card-header">
                <h3>🎵 声音建议</h3>
            </div>
            <div class="inspiration-card-content">
                ${currentInspiration.soundTip}
            </div>
        </div>
    `;
}

function saveInspiration() {
    if (!currentProject || !currentInspiration) {
        showToast('请先生成灵感！', 'error');
        return;
    }
    
    currentProject.inspiration = { ...currentInspiration };
    currentProject.updatedAt = new Date().toISOString();
    saveToStorage();
    
    showToast('灵感已保存！', 'success');
}

function goToScript() {
    if (!currentProject || currentProject.type !== 'video') return;
    
    if (!currentProject.inspiration) {
        showToast('请先生成并保存灵感！', 'error');
        return;
    }
    
    navigateTo('script');
}

// ===================================
// 分镜编辑器
// ===================================

function renderScript() {
    if (!currentProject || currentProject.type !== 'video') {
        navigateTo('home');
        return;
    }
    
    renderStoryboardTable();
    renderSidebar();
}

function renderStoryboardTable() {
    const tbody = document.getElementById('storyboard-body');
    
    if (!currentProject.script || currentProject.script.length === 0) {
        currentProject.script = [{ id: 1, scene: '', dialogue: '', duration: '', notes: '' }];
    }
    
    tbody.innerHTML = currentProject.script.map((row, index) => `
        <tr>
            <td style="width: 50px; text-align: center;">${row.id}</td>
            <td><input type="text" value="${row.scene}" placeholder="描述画面内容..." onchange="updateRow(${index}, 'scene', this.value)"></td>
            <td><input type="text" value="${row.dialogue}" placeholder="台词或旁白..." onchange="updateRow(${index}, 'dialogue', this.value)"></td>
            <td style="width: 80px;"><input type="text" value="${row.duration}" placeholder="秒" onchange="updateRow(${index}, 'duration', this.value)"></td>
            <td style="width: 120px;"><input type="text" value="${row.notes}" placeholder="备注..." onchange="updateRow(${index}, 'notes', this.value)"></td>
            <td style="width: 80px;">
                <div class="row-actions">
                    ${currentProject.script.length > 1 ? `<button class="btn btn-sm btn-outline" onclick="deleteRow(${index})">删除</button>` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function addRow() {
    const newId = currentProject.script.length > 0 
        ? Math.max(...currentProject.script.map(r => r.id)) + 1 
        : 1;
    
    currentProject.script.push({
        id: newId,
        scene: '',
        dialogue: '',
        duration: '',
        notes: ''
    });
    
    renderStoryboardTable();
    autoSave();
}

function deleteRow(index) {
    if (currentProject.script.length <= 1) return;
    currentProject.script.splice(index, 1);
    renderStoryboardTable();
    autoSave();
}

function updateRow(index, field, value) {
    currentProject.script[index][field] = value;
    autoSave();
}

function autoSave() {
    if (!currentProject) return;
    currentProject.updatedAt = new Date().toISOString();
    
    // 更新本地项目列表中的数据
    const idx = projects.findIndex(p => p.id === currentProject.id);
    if (idx !== -1) {
        projects[idx] = { ...currentProject };
    }
    
    saveToStorage();
}

function saveScript() {
    autoSave();
    showToast('分镜脚本已保存！', 'success');
}

// 理论分析
function analyzeScript() {
    if (!currentProject || !currentProject.script) return;
    
    const scriptText = currentProject.script
        .map(r => `${r.scene} ${r.dialogue} ${r.notes}`)
        .join(' ')
        .toLowerCase();
    
    const matchedTheories = theories.filter(theory => 
        theory.keywords.some(keyword => scriptText.includes(keyword))
    );
    
    const container = document.getElementById('theory-results');
    
    if (matchedTheories.length === 0) {
        container.innerHTML = `
            <div class="theory-card">
                <h4>💭 未检测到明显理论点</h4>
                <p>你的脚本内容暂时没有匹配到常见的传播学理论。建议尝试增加一些叙事手法，如反转、情感冲突等。</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = matchedTheories.map(theory => `
        <div class="theory-card">
            <h4>${theory.name}</h4>
            <p>${theory.description}</p>
        </div>
    `).join('');
    
    showToast(`检测到 ${matchedTheories.length} 个理论点！`, 'success');
}

function renderSidebar() {
    const ethicsContainer = document.getElementById('ethics-tips');
    const randomEthics = getMultipleRandom(ethicsTips, 4);
    
    ethicsContainer.innerHTML = `
        <ul>
            ${randomEthics.map(tip => `<li>${tip}</li>`).join('')}
        </ul>
    `;
}

function refreshEthics() {
    renderSidebar();
}

// ===================================
// 图文消息写作
// ===================================

function renderWriting() {
    if (!currentProject || currentProject.type !== 'text') {
        navigateTo('home');
        return;
    }
    
    if (currentProject.article) {
        document.getElementById('writing-editor').innerHTML = currentProject.article;
    }
    
    renderWritingSidebar();
}

function renderWritingSidebar() {
    const ethicsContainer = document.getElementById('writing-ethics');
    const randomEthics = getMultipleRandom(ethicsTips, 4);
    
    ethicsContainer.innerHTML = `
        <ul>
            ${randomEthics.map(tip => `<li>${tip}</li>`).join('')}
        </ul>
    `;
}

function autoSaveArticle() {
    if (!currentProject) return;
    
    currentProject.article = document.getElementById('writing-editor').innerHTML;
    currentProject.updatedAt = new Date().toISOString();
    
    const idx = projects.findIndex(p => p.id === currentProject.id);
    if (idx !== -1) {
        projects[idx] = { ...currentProject };
    }
    
    saveToStorage();
}

function saveArticle() {
    autoSaveArticle();
    showToast('文章已保存！', 'success');
}

// 格式化工具
function formatText(command) {
    document.execCommand(command, false, null);
    document.getElementById('writing-editor').focus();
    autoSaveArticle();
}

function insertMarkdown(prefix, suffix = '') {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    
    const range = selection.getRangeAt(0);
    const selectedText = range.toString();
    
    const newText = document.createTextNode(prefix + selectedText + suffix);
    range.deleteContents();
    range.insertNode(newText);
    
    autoSaveArticle();
}

// 诊断功能
function diagnoseArticle() {
    const content = document.getElementById('writing-editor').innerText;
    const container = document.getElementById('diagnosis-results');
    
    if (!content.trim()) {
        showToast('请先输入一些内容！', 'error');
        return;
    }
    
    let html = '';
    
    // 5W1H 检测
    const fiveW1HResults = {};
    for (const [key, keywords] of Object.entries(fiveW1H)) {
        fiveW1HResults[key] = keywords.some(k => content.includes(k));
    }
    
    const foundCount = Object.values(fiveW1HResults).filter(v => v).length;
    
    html += `
        <div class="diagnosis-item">
            <h4>📌 5W1H 要素检测 <span class="tag ${foundCount >= 4 ? 'tag-success' : 'tag-warning'}">${foundCount}/6</span></h4>
            <div class="tag-list">
                ${Object.entries(fiveW1HResults).map(([key, found]) => `
                    <span class="tag ${found ? 'tag-success' : 'tag-warning'}">${key}</span>
                `).join('')}
            </div>
        </div>
    `;
    
    // 主观词检测
    const foundSubjective = subjectiveWords.filter(word => content.includes(word));
    
    html += `
        <div class="diagnosis-item">
            <h4>🎯 主观词检测</h4>
            ${foundSubjective.length > 0 ? `
                <p style="margin-bottom: 0.5rem;">发现 ${foundSubjective.length} 个主观色彩词汇：</p>
                <div class="tag-list">
                    ${foundSubjective.map(word => `<span class="highlight-word">${word}</span>`).join('')}
                </div>
                <p style="margin-top: 0.5rem; color: var(--gray); font-size: 0.9rem;">
                    💡 建议：新闻写作应尽量使用客观词汇，减少主观评价。
                </p>
            ` : `
                <p class="tag tag-success">✅ 没有发现明显的主观词，保持客观写作！</p>
            `}
        </div>
    `;
    
    // 倒金字塔检测
    const paragraphs = content.split('\n').filter(p => p.trim());
    const firstSentences = paragraphs.slice(0, 3).map(p => {
        const firstPunctuation = p.search(/[。！？!？]/);
        return firstPunctuation > 0 ? p.substring(0, firstPunctuation + 1) : p.substring(0, 50) + '...';
    });
    
    html += `
        <div class="diagnosis-item">
            <h4>📐 倒金字塔结构检测</h4>
            ${paragraphs.length > 0 ? `
                <p style="margin-bottom: 0.5rem;">你写了 ${paragraphs.length} 段。</p>
                ${firstSentences.length > 0 ? `
                    <p style="margin-bottom: 0.5rem;">段落首句：</p>
                    <ul style="margin-left: 1.2rem; color: var(--gray);">
                        ${firstSentences.map((s, i) => `<li>${i === 0 ? '<strong>第一段：</strong>' : `段落${i+1}：`}${s}</li>`).join('')}
                    </ul>
                ` : ''}
                <p style="margin-top: 0.5rem; color: var(--gray); font-size: 0.9rem;">
                    💡 建议：最重要的信息应该放在第一段！确保导语包含核心新闻点。
                </p>
            ` : `
                <p class="tag tag-warning">还没有内容，开始写作吧！</p>
            `}
        </div>
    `;
    
    container.innerHTML = html;
    showToast('诊断完成！', 'success');
}

function analyzeWritingTheory() {
    const container = document.getElementById('writing-theory-results');
    const matchedTheories = getMultipleRandom(theories, 3);
    
    container.innerHTML = matchedTheories.map(theory => `
        <div class="theory-card">
            <h4>${theory.name}</h4>
            <p>${theory.description}</p>
        </div>
    `).join('');
    
    showToast('理论透镜已更新！', 'success');
}

// ===================================
// 采访模拟器
// ===================================

function renderInterview() {
    // 重置状态
    resetInterviewState();
    renderCharacterSelect();
}

function resetInterviewState() {
    interviewCharacter = null;
    interviewMessages = [];
    openEndedCount = 0;
    closedEndedCount = 0;
    keyInfoRevealed = false;
    interviewEnded = false;
}

function renderCharacterSelect() {
    const container = document.getElementById('character-select');
    
    container.innerHTML = `
        <div class="character-select-wrap">
            <label for="character-dropdown">选择采访对象：</label>
            <select id="character-dropdown" class="form-input">
                <option value="">-- 请选择 --</option>
                ${interviewCharacters.map(c => `
                    <option value="${c.id}">${c.avatar} ${c.name} - ${c.description}</option>
                `).join('')}
            </select>
        </div>
        <div id="character-info" class="empty-state hidden" style="padding: 2rem;">
            <div class="empty-state-icon" id="selected-avatar">👤</div>
            <h3 id="selected-name">选择角色</h3>
            <p id="selected-desc"></p>
            <p id="selected-personality" style="color: var(--coral);"></p>
        </div>
    `;
    
    document.getElementById('character-dropdown').addEventListener('change', function() {
        const charId = this.value;
        if (!charId) {
            document.getElementById('character-info').classList.add('hidden');
            return;
        }
        
        interviewCharacter = interviewCharacters.find(c => c.id === charId);
        const info = document.getElementById('character-info');
        info.classList.remove('hidden');
        info.querySelector('.empty-state-icon').textContent = interviewCharacter.avatar;
        document.getElementById('selected-name').textContent = interviewCharacter.name;
        document.getElementById('selected-desc').textContent = interviewCharacter.description;
        document.getElementById('selected-personality').textContent = `性格特点：${interviewCharacter.personality}`;
    });
}

function startInterview() {
    if (!interviewCharacter) {
        showToast('请先选择采访对象！', 'error');
        return;
    }
    
    document.getElementById('character-section').classList.add('hidden');
    document.getElementById('chat-section').classList.remove('hidden');
    document.getElementById('chat-header').innerHTML = `
        <div class="interview-avatar">${interviewCharacter.avatar}</div>
        <div class="interview-info">
            <h3>${interviewCharacter.name}</h3>
            <p>${interviewCharacter.description}</p>
        </div>
    `;
    
    // 添加开场白
    interviewMessages = [];
    addMessage('interviewee', interviewCharacter.responses.greeting);
}

function addMessage(role, content) {
    const messagesContainer = document.getElementById('chat-messages');
    const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    const messageEl = document.createElement('div');
    messageEl.className = `message message-${role}`;
    messageEl.innerHTML = `
        <div class="message-bubble">${content}</div>
        <div class="message-time">${time}</div>
    `;
    
    messagesContainer.appendChild(messageEl);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    interviewMessages.push({ role, content, time });
    updateInterviewStats();
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const content = input.value.trim();
    
    if (!content) return;
    if (interviewEnded) {
        showToast('采访已结束，请点击"重新开始"！', 'error');
        return;
    }
    
    // 添加用户消息
    addMessage('interviewer', content);
    input.value = '';
    
    // 判断问题类型
    const isOpenEnded = /^[什么|怎么|如何|为什么|为何|怎样|谁|哪]/u.test(content);
    if (isOpenEnded) {
        openEndedCount++;
    } else {
        closedEndedCount++;
    }
    updateInterviewStats();
    
    // 生成回复（延迟）
    setTimeout(() => {
        generateResponse(content);
    }, 800);
}

function generateResponse(question) {
    let response;
    const lowerQ = question.toLowerCase();
    
    // 检查是否触发了关键信息
    const triggered = interviewCharacter.keyTriggers.some(trigger => 
        lowerQ.includes(trigger.toLowerCase())
    );
    
    if (triggered && !keyInfoRevealed) {
        keyInfoRevealed = true;
        response = interviewCharacter.responses.key;
    } else if (lowerQ.includes('感') || lowerQ.includes('心情') || lowerQ.includes('觉得')) {
        response = getRandomItem(interviewCharacter.responses.emotion);
    } else if (lowerQ.includes('时间') || lowerQ.includes('时候') || lowerQ.includes('日期') || 
               lowerQ.includes('地点') || lowerQ.includes('地方') || lowerQ.includes('数字') ||
               lowerQ.includes('多少') || lowerQ.includes('几次')) {
        response = getRandomItem(interviewCharacter.responses.fact);
    } else if (lowerQ.includes('记得') || lowerQ.includes('具体') || lowerQ.includes('细节')) {
        response = getRandomItem(interviewCharacter.responses.detail);
    } else if (Math.random() < 0.3) {
        response = getRandomItem(interviewCharacter.responses.hesitant);
    } else {
        response = getRandomItem(interviewCharacter.responses.default);
    }
    
    addMessage('interviewee', response);
}

function updateInterviewStats() {
    document.getElementById('stat-open').textContent = openEndedCount;
    document.getElementById('stat-closed').textContent = closedEndedCount;
    document.getElementById('stat-key').textContent = keyInfoRevealed ? '✓' : '✗';
}

function endInterview() {
    if (interviewEnded) return;
    interviewEnded = true;
    
    const assessment = document.getElementById('assessment-result');
    
    let html = '<h4>📊 采访评估</h4>';
    html += `<p><strong>开放式问题：</strong> ${openEndedCount} 个</p>`;
    html += `<p><strong>闭合式问题：</strong> ${closedEndedCount} 个</p>`;
    html += `<p><strong>关键信息获取：</strong> ${keyInfoRevealed ? '✅ 已获取' : '❌ 未获取'}</p>`;
    
    html += '<div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">';
    
    if (openEndedCount >= 5 && keyInfoRevealed) {
        html += '<p>🌟 <strong>优秀！</strong>你善于使用开放式问题引导受访者，并成功获取了关键信息。</p>';
    } else if (openEndedCount >= 3) {
        html += '<p>👍 <strong>不错！</strong>你的提问方式比较开放，但可以再深入追问以获取更多信息。</p>';
    } else {
        html += '<p>💡 <strong>建议：</strong>多使用"为什么""怎么""什么感觉"这类开放式问题，可以获得更丰富的回答。</p>';
    }
    
    if (!keyInfoRevealed && openEndedCount >= 3) {
        html += '<p style="margin-top: 0.5rem;">提示：尝试问一些更直接的问题，涉及"为什么""关键""真相"等词可能会触发更多信息。</p>';
    }
    
    html += '</div>';
    
    assessment.innerHTML = html;
    assessment.classList.remove('hidden');
    
    document.getElementById('btn-end').classList.add('hidden');
}

function resetInterview() {
    document.getElementById('character-section').classList.remove('hidden');
    document.getElementById('chat-section').classList.add('hidden');
    document.getElementById('chat-messages').innerHTML = '';
    document.getElementById('assessment-result').classList.add('hidden');
    document.getElementById('btn-end').classList.remove('hidden');
    
    resetInterviewState();
    renderCharacterSelect();
    updateInterviewStats();
}

// ===================================
// 数据导出
// ===================================

function exportData() {
    const dataStr = JSON.stringify(projects, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `news-studio-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('数据已导出！', 'success');
}

// ===================================
// 初始化
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    
    // 监听路由变化
    window.addEventListener('hashchange', handleHashChange);
    
    // 初始渲染
    handleHashChange();
    
    // 键盘事件
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeNewProjectModal();
        }
    });
    
    // 点击模态框外部关闭
    document.getElementById('modal-new-project').addEventListener('click', function(e) {
        if (e.target === this) {
            closeNewProjectModal();
        }
    });
    
    // 输入框回车创建
    document.getElementById('project-title-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            createProject();
        }
    });
    
    // 采访输入框回车发送
    document.getElementById('chat-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
});

// 导出给全局使用
window.navigateTo = navigateTo;
window.showNewProjectModal = showNewProjectModal;
window.closeNewProjectModal = closeNewProjectModal;
window.selectProjectType = selectProjectType;
window.createProject = createProject;
window.deleteProject = deleteProject;
window.generateInspiration = generateInspiration;
window.saveInspiration = saveInspiration;
window.goToScript = goToScript;
window.addRow = addRow;
window.deleteRow = deleteRow;
window.updateRow = updateRow;
window.saveScript = saveScript;
window.analyzeScript = analyzeScript;
window.refreshEthics = refreshEthics;
window.formatText = formatText;
window.insertMarkdown = insertMarkdown;
window.saveArticle = saveArticle;
window.autoSaveArticle = autoSaveArticle;
window.diagnoseArticle = diagnoseArticle;
window.analyzeWritingTheory = analyzeWritingTheory;
window.selectCharacter = function(id) {
    document.getElementById('character-dropdown').value = id;
    document.getElementById('character-dropdown').dispatchEvent(new Event('change'));
};
window.startInterview = startInterview;
window.sendMessage = sendMessage;
window.endInterview = endInterview;
window.resetInterview = resetInterview;
window.exportData = exportData;
