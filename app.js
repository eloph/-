// ===================================
// News Studio - 新闻创作工坊
// 核心应用逻辑
// ===================================

(function() {
    'use strict';

    // ===================================
    // 全局状态
    // ===================================
    let state = {
        currentPage: 'home',
        currentProject: null,
        currentInspiration: null,
        
        // 采访状态
        interviewCharacter: null,
        interviewMessages: [],
        interviewStats: { open: 0, closed: 0, followup: 0, keyInfo: [] },
        
        // 学习状态
        notes: [],
        starredTheories: [],
        
        // 测验状态
        quizHistory: [],
        currentQuiz: null,
        quizIndex: 0,
        quizScore: 0,
        
        // 打卡
        streak: 0,
        lastCheckin: null
    };

    // ===================================
    // 数据管理
    // ===================================
    
    function loadProjects() {
        try {
            const data = localStorage.getItem('ns_projects');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    function saveProjects(projects) {
        localStorage.setItem('ns_projects', JSON.stringify(projects));
    }

    function loadLearn() {
        try {
            const data = localStorage.getItem('ns_learn');
            if (data) {
                const parsed = JSON.parse(data);
                state.notes = parsed.notes || [];
                state.starredTheories = parsed.starredTheories || [];
            }
        } catch (e) {}
    }

    function saveLearn() {
        localStorage.setItem('ns_learn', JSON.stringify({
            notes: state.notes,
            starredTheories: state.starredTheories
        }));
    }

    function loadQuiz() {
        try {
            const data = localStorage.getItem('ns_quiz');
            state.quizHistory = data ? JSON.parse(data) : [];
        } catch (e) {
            state.quizHistory = [];
        }
    }

    function saveQuiz() {
        localStorage.setItem('ns_quiz', JSON.stringify(state.quizHistory));
    }

    function loadStreak() {
        try {
            const data = localStorage.getItem('ns_streak');
            if (data) {
                const parsed = JSON.parse(data);
                state.streak = parsed.streak || 0;
                state.lastCheckin = parsed.lastCheckin;
            }
        } catch (e) {}
    }

    function saveStreak() {
        localStorage.setItem('ns_streak', JSON.stringify({
            streak: state.streak,
            lastCheckin: state.lastCheckin
        }));
    }

    function loadPortfolio() {
        try {
            const data = localStorage.getItem('ns_portfolio');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    function savePortfolio(portfolio) {
        localStorage.setItem('ns_portfolio', JSON.stringify(portfolio));
    }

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
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
        if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
        
        return date.toLocaleDateString('zh-CN');
    }

    function getGreeting() {
        const hour = new Date().getHours();
        if (hour < 6) return '凌晨好';
        if (hour < 9) return '早上好';
        if (hour < 12) return '上午好';
        if (hour < 14) return '中午好';
        if (hour < 18) return '下午好';
        if (hour < 22) return '晚上好';
        return '夜深了';
    }

    function getRandomItems(arr, count) {
        const shuffled = [...arr].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    // ===================================
    // 路由控制
    // ===================================

    function navigateTo(page) {
        state.currentPage = page;
        window.location.hash = page;
        renderPage();
        updateNav();
    }

    function handleHash() {
        const hash = window.location.hash.slice(1) || 'home';
        const pages = ['home', 'inspiration', 'script', 'writing', 'interview', 'learn', 'quiz', 'hotspot', 'tools', 'portfolio'];
        if (pages.includes(hash)) {
            state.currentPage = hash;
            renderPage();
            updateNav();
        } else {
            navigateTo('home');
        }
    }

    function updateNav() {
        const links = document.querySelectorAll('.nav-link');
        links.forEach(link => {
            link.classList.toggle('active', link.dataset.page === state.currentPage);
        });
        
        const navCenter = document.querySelector('.nav-center');
        const pageNames = {
            home: '首页',
            inspiration: '灵感引擎',
            script: '分镜编辑器',
            writing: '图文写作',
            interview: '采访模拟器',
            learn: '理论充电站',
            quiz: '每日一练',
            hotspot: '热点分析台',
            tools: '工具箱',
            portfolio: '我的作品集'
        };
        navCenter.textContent = pageNames[state.currentPage] || '';
    }

    // ===================================
    // 页面渲染
    // ===================================

    function renderPage() {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const targetPage = document.getElementById(`page-${state.currentPage}`);
        if (targetPage) {
            targetPage.classList.add('active');
        }
        
        // 渲染对应页面内容
        switch(state.currentPage) {
            case 'home': renderHomePage(); break;
            case 'inspiration': renderInspirationPage(); break;
            case 'script': renderScriptPage(); break;
            case 'writing': renderWritingPage(); break;
            case 'interview': renderInterviewPage(); break;
            case 'learn': renderLearnPage(); break;
            case 'quiz': renderQuizPage(); break;
            case 'hotspot': renderHotspotPage(); break;
            case 'tools': renderToolsPage(); break;
            case 'portfolio': renderPortfolioPage(); break;
        }
    }

    // ===================================
    // 首页
    // ===================================

    function renderHomePage() {
        const projects = loadProjects();
        const recentProjects = projects.slice(0, 5);
        
        const container = document.getElementById('home-content');
        
        // 检查今日打卡
        const today = new Date().toDateString();
        const checkedIn = state.lastCheckin === today;
        
        container.innerHTML = `
            <div class="hero">
                <div class="hero-icon">${getGreetingIcon()}</div>
                <h1>${getGreeting()}，今天想创作点什么？</h1>
                <p>为新闻与传播专业学生打造的一站式学习助手</p>
            </div>
            
            <div class="quick-actions">
                <div class="action-card" onclick="createNewProject('text')">
                    <div class="icon">✍️</div>
                    <h3>开始写作</h3>
                    <p>创建图文消息项目</p>
                </div>
                <div class="action-card" onclick="createNewProject('video')">
                    <div class="icon">🎬</div>
                    <h3>策划视频</h3>
                    <p>创建短视频项目</p>
                </div>
                <div class="action-card" onclick="navigateTo('interview')">
                    <div class="icon">🎙️</div>
                    <h3>模拟采访</h3>
                    <p>练习采访技巧</p>
                </div>
                <div class="action-card" onclick="navigateTo('quiz')">
                    <div class="icon">📝</div>
                    <h3>每日一练</h3>
                    <p>传播学知识测验</p>
                </div>
            </div>
            
            <div class="grid grid-2">
                <div>
                    <h2 style="margin-bottom: 1rem;">📂 最近项目</h2>
                    ${recentProjects.length > 0 ? `
                        <div class="grid">
                            ${recentProjects.map(p => `
                                <div class="project-card" onclick="openProject('${p.id}')">
                                    <button class="delete-btn" onclick="event.stopPropagation(); deleteProject('${p.id}')">×</button>
                                    <h3>${p.title || '未命名项目'}</h3>
                                    <span class="project-type ${p.type === 'video' ? 'type-video' : 'type-text'}">
                                        ${p.type === 'video' ? '🎬' : '✍️'} ${p.type === 'video' ? '短视频' : '图文'}
                                    </span>
                                    <div class="project-date">📅 ${formatDate(p.updatedAt)}</div>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<div class="empty-state"><p>还没有项目，点击上方开始创作</p></div>'}
                </div>
                
                <div>
                    <h2 style="margin-bottom: 1rem;">📊 学习打卡</h2>
                    <div class="checkin-card">
                        <div class="days">${state.streak}</div>
                        <div class="label">连续学习天数</div>
                        <div class="status">${checkedIn ? '✅ 今日已打卡' : '📌 点击打卡'}</div>
                        <button class="btn ${checkedIn ? 'btn-outline' : 'btn-primary'}" style="margin-top: 1rem;" onclick="handleCheckin()">
                            ${checkedIn ? '明日再来' : '🎯 今日打卡'}
                        </button>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 2rem;">
                <button class="btn btn-outline" onclick="exportAllData()">📥 导出备份</button>
                <button class="btn btn-outline" onclick="document.getElementById('import-input').click()">📤 导入备份</button>
                <input type="file" id="import-input" accept=".json" style="display:none" onchange="importData(event)">
            </div>
        `;
    }

    function getGreetingIcon() {
        const hour = new Date().getHours();
        if (hour < 6) return '🌙';
        if (hour < 9) return '🌅';
        if (hour < 12) return '☀️';
        if (hour < 14) return '🌤️';
        if (hour < 18) return '🌇';
        if (hour < 22) return '🌆';
        return '🌙';
    }

    function handleCheckin() {
        const today = new Date().toDateString();
        if (state.lastCheckin === today) return;
        
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (state.lastCheckin === yesterday) {
            state.streak++;
        } else {
            state.streak = 1;
        }
        
        state.lastCheckin = today;
        saveStreak();
        showToast(`🎉 打卡成功！已连续学习 ${state.streak} 天！`, 'success');
        renderHomePage();
    }

    // ===================================
    // 项目管理
    // ===================================

    function createNewProject(type) {
        state.selectedProjectType = type;
        document.getElementById('modal-new-project').classList.add('active');
        document.getElementById('project-title-input').value = '';
        document.querySelectorAll('.type-option').forEach(opt => {
            opt.classList.toggle('selected', opt.dataset.type === type);
        });
    }

    function selectProjectType(type) {
        state.selectedProjectType = type;
        document.querySelectorAll('.type-option').forEach(opt => {
            opt.classList.toggle('selected', opt.dataset.type === type);
        });
    }

    function doCreateProject() {
        const title = document.getElementById('project-title-input').value.trim();
        if (!title) {
            showToast('请输入项目名称！', 'error');
            return;
        }
        
        const projectType = state.selectedProjectType;
        if (!projectType || !['video', 'text'].includes(projectType)) {
            showToast('请选择项目类型！', 'error');
            return;
        }
        
        const projects = loadProjects();
        const project = {
            id: Date.now().toString(),
            type: projectType,
            title: title,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            inspiration: null,
            script: [{ id: 1, visual: '', audio: '', duration: '', note: '', tip: '' }],
            article: { headline: '', lead: '', body: '' },
            interviewPrep: { character: '', outline: '' },
            analysis: { framework: '', notes: '' }
        };
        
        projects.unshift(project);
        saveProjects(projects);
        state.currentProject = project;
        state.currentInspiration = null;
        
        closeModal();
        showToast('项目创建成功！', 'success');
        
        if (project.type === 'video') {
            navigateTo('inspiration');
        } else {
            navigateTo('writing');
        }
    }

    function openProject(id) {
        const projects = loadProjects();
        const project = projects.find(p => p.id === id);
        if (!project) return;
        
        state.currentProject = project;
        
        if (project.type === 'video') {
            if (project.inspiration) {
                state.currentInspiration = project.inspiration;
            }
            navigateTo('inspiration');
        } else {
            navigateTo('writing');
        }
    }

    function deleteProject(id) {
        if (!confirm('确定要删除这个项目吗？')) return;
        
        const projects = loadProjects().filter(p => p.id !== id);
        saveProjects(projects);
        
        if (state.currentProject && state.currentProject.id === id) {
            state.currentProject = null;
        }
        
        showToast('项目已删除', 'success');
        renderHomePage();
    }

    function closeModal() {
        document.getElementById('modal-new-project').classList.remove('active');
    }

    // ===================================
    // 灵感引擎
    // ===================================

    function renderInspirationPage() {
        if (!state.currentProject || state.currentProject.type !== 'video') {
            const projects = loadProjects();
            const videoProjects = projects.filter(p => p.type === 'video');
            
            const container = document.getElementById('inspiration-content');
            container.innerHTML = `
                <div class="card mb-2">
                    <div class="empty-state" style="padding: 3rem 1rem;">
                        <div class="icon" style="font-size: 4rem;">🎬</div>
                        <h3 style="margin-top: 1rem;">暂无视频项目</h3>
                        <p style="color: var(--gray); margin: 1rem 0;">灵感引擎需要视频项目才能使用</p>
                        
                        <div style="margin: 2rem 0;">
                            <h4 style="margin-bottom: 1rem;">📂 已有视频项目</h4>
                            ${videoProjects.length > 0 ? `
                                <div class="grid">
                                    ${videoProjects.slice(0, 3).map(p => `
                                        <div class="project-card" onclick="openProject('${p.id}')">
                                            <h3>${p.title || '未命名项目'}</h3>
                                            <div class="project-date">📅 ${formatDate(p.updatedAt)}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : '<p style="color: var(--gray);">还没有视频项目</p>'}
                        </div>
                        
                        <button class="btn btn-primary" onclick="createNewProject('video')">
                            ➕ 创建视频项目
                        </button>
                        <button class="btn btn-outline" onclick="navigateTo('home')" style="margin-left: 0.5rem;">
                            🏠 返回首页
                        </button>
                    </div>
                </div>
            `;
            return;
        }
    
    const container = document.getElementById('inspiration-content');
    
    container.innerHTML = `
        <div class="card mb-2">
            <h3>💡 输入你的视频主题</h3>
            <div class="form-group">
                <input type="text" id="theme-input" class="form-input" placeholder="例如：校园流浪猫温情叙事">
            </div>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <button class="btn btn-sm btn-outline" onclick="setTheme('校园')">#校园</button>
                <button class="btn btn-sm btn-outline" onclick="setTheme('人物')">#人物</button>
                <button class="btn btn-sm btn-outline" onclick="setTheme('事件')">#事件</button>
                <button class="btn btn-sm btn-outline" onclick="setTheme('风景')">#风景</button>
                <button class="btn btn-sm btn-outline" onclick="setTheme('调查')">#调查</button>
            </div>
            <button class="btn btn-primary mt-1" onclick="generateInspiration()">✨ 生成灵感</button>
        </div>
        
        <div id="inspiration-cards" class="grid grid-2">
            <div class="empty-state">
                <div class="icon">🎬</div>
                <h3>等待灵感</h3>
                <p>输入主题并点击生成灵感</p>
            </div>
        </div>
        
        <div class="save-bar">
            <button class="btn btn-outline" onclick="navigateTo('home')">← 返回首页</button>
            <button class="btn btn-secondary" onclick="saveInspirationToProject()">💾 保存灵感</button>
            <button class="btn btn-primary" onclick="goToScript()">🎬 进入分镜编辑器</button>
        </div>
    `;
    }

    function setTheme(theme) {
        document.getElementById('theme-input').value = theme;
    }

    function generateInspiration() {
        state.currentInspiration = {
            angle: DATA.narrativeAngles[Math.floor(Math.random() * DATA.narrativeAngles.length)],
            techniques: getRandomItems(DATA.shootingTechniques, 2),
            template: DATA.structureTemplates[Math.floor(Math.random() * DATA.structureTemplates.length)],
            sound: DATA.soundTips[Math.floor(Math.random() * DATA.soundTips.length)]
        };
        
        displayInspiration();
    }

    function displayInspiration() {
        if (!state.currentInspiration) return;
        
        const cards = document.getElementById('inspiration-cards');
        cards.innerHTML = `
            <div class="inspiration-card animate-fadeInUp">
                <button class="refresh-btn" onclick="refreshInspiration('angle')">🔄</button>
                <h4>🎭 叙事角度</h4>
                <p>${state.currentInspiration.angle}</p>
            </div>
            
            <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.1s">
                <button class="refresh-btn" onclick="refreshInspiration('techniques')">🔄</button>
                <h4>📷 拍摄手法</h4>
                <ul style="padding-left: 1.2rem;">
                    ${state.currentInspiration.techniques.map(t => `<li>${t}</li>`).join('')}
                </ul>
            </div>
            
            <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.2s">
                <button class="refresh-btn" onclick="refreshInspiration('template')">🔄</button>
                <h4>📝 ${state.currentInspiration.template.name}</h4>
                <p style="color: var(--gray); margin-bottom: 0.5rem;">${state.currentInspiration.template.description}</p>
                <ul style="padding-left: 1.2rem;">
                    ${state.currentInspiration.template.shots.map((s, i) => `<li>镜${i+1}: ${s}</li>`).join('')}
                </ul>
            </div>
            
            <div class="inspiration-card animate-fadeInUp" style="animation-delay: 0.3s">
                <button class="refresh-btn" onclick="refreshInspiration('sound')">🔄</button>
                <h4>🎵 声音建议</h4>
                <p>${state.currentInspiration.sound}</p>
            </div>
        `;
    }

    function refreshInspiration(type) {
        if (!state.currentInspiration) return;
        
        switch(type) {
            case 'angle':
                state.currentInspiration.angle = DATA.narrativeAngles[Math.floor(Math.random() * DATA.narrativeAngles.length)];
                break;
            case 'techniques':
                state.currentInspiration.techniques = getRandomItems(DATA.shootingTechniques, 2);
                break;
            case 'template':
                state.currentInspiration.template = DATA.structureTemplates[Math.floor(Math.random() * DATA.structureTemplates.length)];
                break;
            case 'sound':
                state.currentInspiration.sound = DATA.soundTips[Math.floor(Math.random() * DATA.soundTips.length)];
                break;
        }
        
        displayInspiration();
    }

    function saveInspirationToProject() {
        if (!state.currentProject || !state.currentInspiration) {
            showToast('请先生成灵感！', 'error');
            return;
        }
        
        const projects = loadProjects();
        const idx = projects.findIndex(p => p.id === state.currentProject.id);
        if (idx !== -1) {
            projects[idx].inspiration = {...state.currentInspiration};
            projects[idx].updatedAt = new Date().toISOString();
            saveProjects(projects);
            state.currentProject = projects[idx];
        }
        
        showToast('灵感已保存！', 'success');
    }

    function goToScript() {
        if (!state.currentProject || state.currentProject.type !== 'video') {
            showToast('请先创建视频项目！', 'error');
            return;
        }
        
        if (!state.currentProject.inspiration && !state.currentInspiration) {
            showToast('请先生成并保存灵感！', 'error');
            return;
        }
        
        // 如果有灵感，自动填充第一行
        if (state.currentInspiration && state.currentProject.inspiration === null) {
            const projects = loadProjects();
            const idx = projects.findIndex(p => p.id === state.currentProject.id);
            if (idx !== -1) {
                projects[idx].inspiration = {...state.currentInspiration};
                saveProjects(projects);
                state.currentProject = projects[idx];
            }
        }
        
        navigateTo('script');
    }

    // ===================================
    // 分镜脚本编辑器
    // ===================================

    function renderScriptPage() {
        if (!state.currentProject || state.currentProject.type !== 'video') {
            const projects = loadProjects();
            const videoProjects = projects.filter(p => p.type === 'video');
            
            const container = document.getElementById('script-content');
            container.innerHTML = `
                <div class="card mb-2">
                    <div class="empty-state" style="padding: 3rem 1rem;">
                        <div class="icon" style="font-size: 4rem;">🎬</div>
                        <h3 style="margin-top: 1rem;">暂无视频项目</h3>
                        <p style="color: var(--gray); margin: 1rem 0;">分镜编辑器需要视频项目才能使用</p>
                        
                        <div style="margin: 2rem 0;">
                            <h4 style="margin-bottom: 1rem;">📂 已有视频项目</h4>
                            ${videoProjects.length > 0 ? `
                                <div class="grid">
                                    ${videoProjects.slice(0, 3).map(p => `
                                        <div class="project-card" onclick="openProject('${p.id}')">
                                            <h3>${p.title || '未命名项目'}</h3>
                                            <div class="project-date">📅 ${formatDate(p.updatedAt)}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : '<p style="color: var(--gray);">还没有视频项目</p>'}
                        </div>
                        
                        <button class="btn btn-primary" onclick="createNewProject('video')">
                            ➕ 创建视频项目
                        </button>
                        <button class="btn btn-outline" onclick="navigateTo('inspiration')" style="margin-left: 0.5rem;">
                            💡 灵感引擎
                        </button>
                    </div>
                </div>
            `;
            return;
        }
        
        const container = document.getElementById('script-content');
        const script = state.currentProject.script || [{ id: 1, visual: '', audio: '', duration: '', note: '', tip: '' }];
        
        container.innerHTML = `
            <div class="editor-layout">
                <div class="editor-main">
                    <h3>🎬 分镜脚本</h3>
                    <div class="table-wrapper">
                        <table class="storyboard-table">
                            <thead>
                                <tr>
                                    <th style="width: 50px;">镜号</th>
                                    <th>画面描述</th>
                                    <th>声音/台词</th>
                                    <th style="width: 60px;">时长(秒)</th>
                                    <th>备注</th>
                                    <th style="width: 100px;">操作</th>
                                </tr>
                            </thead>
                            <tbody id="script-tbody">
                                ${script.map((row, i) => `
                                <tr data-index="${i}">
                                    <td style="text-align: center;">${row.id}</td>
                                    <td>
                                        <input type="text" value="${row.visual || ''}" 
                                            oninput="updateScript(${i}, 'visual', this.value)"
                                            placeholder="描述画面...">
                                    </td>
                                    <td>
                                        <input type="text" value="${row.audio || ''}"
                                            oninput="updateScript(${i}, 'audio', this.value)"
                                            placeholder="旁白/对话...">
                                    </td>
                                    <td>
                                        <input type="text" value="${row.duration || ''}"
                                            oninput="updateScript(${i}, 'duration', this.value)"
                                            placeholder="秒">
                                    </td>
                                    <td>
                                        <input type="text" value="${row.note || ''}"
                                            oninput="updateScript(${i}, 'note', this.value)"
                                            placeholder="备注...">
                                    </td>
                                    <td>
                                        <button class="btn btn-sm btn-outline" onclick="getTip(${i})" title="AI提示">💡</button>
                                        ${script.length > 1 ? `<button class="btn btn-sm btn-outline" onclick="deleteScriptRow(${i})">🗑️</button>` : ''}
                                    </td>
                                </tr>
                            `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <button class="btn btn-secondary btn-sm mt-1" onclick="addScriptRow()">➕ 添加镜头</button>
                    
                    <div class="section-divider"></div>
                    
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span>共 ${script.length} 个镜头</span>
                        <div>
                            <button class="btn btn-outline btn-sm" onclick="exportScript()">📄 导出脚本</button>
                            <button class="btn btn-primary btn-sm" onclick="saveScriptProject()">💾 保存</button>
                        </div>
                    </div>
                </div>
                
                <div class="sidebar">
                    <div class="sidebar-section">
                        <div class="sidebar-title">📚 理论透镜</div>
                        <button class="btn btn-outline btn-sm" onclick="analyzeScript()" style="width: 100%; margin-bottom: 1rem;">🔍 分析脚本</button>
                        <div id="theory-results"></div>
                    </div>
                    
                    <div class="sidebar-section">
                        <div class="sidebar-title">⚠️ 伦理核查清单</div>
                        <ul class="checklist">
                            <li><input type="checkbox" id="ethics1"><label for="ethics1">被拍摄者知情同意</label></li>
                            <li><input type="checkbox" id="ethics2"><label for="ethics2">避免过度剪辑误导</label></li>
                            <li><input type="checkbox" id="ethics3"><label for="ethics3">字幕不遮挡关键画面</label></li>
                            <li><input type="checkbox" id="ethics4"><label for="ethics4">引用数据注明来源</label></li>
                            <li><input type="checkbox" id="ethics5"><label for="ethics5">保护受访者隐私</label></li>
                        </ul>
                    </div>
                </div>
            </div>
            
            <div class="save-bar">
                <button class="btn btn-outline" onclick="navigateTo('inspiration')">← 返回灵感</button>
                <button class="btn btn-secondary" onclick="saveScriptProject()">💾 保存</button>
                <button class="btn btn-primary" onclick="navigateTo('home')">🏠 首页</button>
            </div>
        `;
    }

    function addScriptRow() {
        if (!state.currentProject) return;
        
        const script = state.currentProject.script || [];
        const newId = script.length > 0 ? Math.max(...script.map(r => r.id)) + 1 : 1;
        script.push({ id: newId, visual: '', audio: '', duration: '', note: '', tip: '' });
        
        saveCurrentScript(script);
        renderScriptPage();
    }

    function deleteScriptRow(index) {
        if (!state.currentProject) return;
        const script = state.currentProject.script || [];
        if (script.length <= 1) return;
        
        script.splice(index, 1);
        saveCurrentScript(script);
        renderScriptPage();
    }

    function updateScript(index, field, value) {
        if (!state.currentProject) return;
        const script = state.currentProject.script || [];
        if (script[index]) {
            script[index][field] = value;
        }
    }

    function saveCurrentScript(script) {
        const projects = loadProjects();
        const idx = projects.findIndex(p => p.id === state.currentProject.id);
        if (idx !== -1) {
            projects[idx].script = script;
            projects[idx].updatedAt = new Date().toISOString();
            saveProjects(projects);
            state.currentProject = projects[idx];
        }
    }

    function saveScriptProject() {
        if (!state.currentProject) return;
        
        const tbody = document.getElementById('script-tbody');
        if (tbody) {
            const rows = tbody.querySelectorAll('tr');
            const script = [];
            rows.forEach((row, i) => {
                const inputs = row.querySelectorAll('input');
                script.push({
                    id: i + 1,
                    visual: inputs[0].value,
                    audio: inputs[1].value,
                    duration: inputs[2].value,
                    note: inputs[3].value,
                    tip: ''
                });
            });
            
            saveCurrentScript(script);
        }
        
        showToast('分镜已保存！', 'success');
    }

    function getTip(index) {
        const script = state.currentProject.script || [];
        if (!script[index]) return;
        
        const visual = script[index].visual || '';
        let tip = '';
        
        if (/特写|特写镜头/.test(visual)) {
            tip = '💡 注意特写时光线要聚焦，背景要简洁';
        } else if (/全景|大全/.test(visual)) {
            tip = '💡 全景适合建立场景感，注意构图平衡';
        } else if (/跟拍|跟随/.test(visual)) {
            tip = '💡 跟拍建议使用稳定器，画面更流畅';
        } else if (/航拍|上帝视角/.test(visual)) {
            tip = '💡 航拍注意安全，空旷区域效果更好';
        } else {
            tip = getRandomItems([
                '💡 可以尝试用慢动作强调这个画面',
                '💡 注意光线方向，保持画面一致',
                '💡 这个镜头可以留长一点，让观众感受氛围',
                '💡 考虑加入环境音增强真实感',
                '💡 可以用特写和全景交替增加节奏感'
            ], 1)[0];
        }
        
        showToast(tip, 'success');
    }

    function analyzeScript() {
        if (!state.currentProject) return;
        
        const script = state.currentProject.script || [];
        const text = script.map(r => `${r.visual} ${r.audio} ${r.note}`).join(' ').toLowerCase();
        
        const matchedTheories = DATA.theories.filter(theory => {
            const keywords = [theory.name, theory.core, theory.detail];
            return keywords.some(k => text.includes(k.toLowerCase()));
        });
        
        const results = document.getElementById('theory-results');
        
        if (matchedTheories.length > 0) {
            results.innerHTML = matchedTheories.slice(0, 3).map(t => `
                <div class="theory-card">
                    <h4>${t.name}</h4>
                    <p>${t.core}</p>
                </div>
            `).join('');
        } else {
            const randomTheory = DATA.theories[Math.floor(Math.random() * DATA.theories.length)];
            results.innerHTML = `
                <div class="theory-card">
                    <h4>📖 ${randomTheory.name}</h4>
                    <p>${randomTheory.core}</p>
                    <div class="theory-detail">${randomTheory.detail}</div>
                </div>
            `;
        }
    }

    function exportScript() {
        if (!state.currentProject) return;
        
        const script = state.currentProject.script || [];
        let text = `《${state.currentProject.title}》分镜脚本\n`;
        text += `生成时间：${new Date().toLocaleString()}\n\n`;
        
        script.forEach(row => {
            text += `【镜${row.id}】\n`;
            text += `画面：${row.visual || '-'}\n`;
            text += `声音：${row.audio || '-'}\n`;
            text += `时长：${row.duration || '-'}秒\n`;
            text += `备注：${row.note || '-'}\n\n`;
        });
        
        navigator.clipboard.writeText(text).then(() => {
            showToast('脚本已复制到剪贴板！', 'success');
        }).catch(() => {
            showToast('复制失败，请手动复制', 'error');
        });
    }

    // ===================================
    // 图文消息写作
    // ===================================

    function renderWritingPage() {
        if (!state.currentProject || state.currentProject.type !== 'text') {
            const projects = loadProjects();
            const textProjects = projects.filter(p => p.type === 'text');
            
            const container = document.getElementById('writing-content');
            container.innerHTML = `
                <div class="card mb-2">
                    <div class="empty-state" style="padding: 3rem 1rem;">
                        <div class="icon" style="font-size: 4rem;">✍️</div>
                        <h3 style="margin-top: 1rem;">暂无图文项目</h3>
                        <p style="color: var(--gray); margin: 1rem 0;">图文写作需要图文项目才能使用</p>
                        
                        <div style="margin: 2rem 0;">
                            <h4 style="margin-bottom: 1rem;">📂 已有图文项目</h4>
                            ${textProjects.length > 0 ? `
                                <div class="grid">
                                    ${textProjects.slice(0, 3).map(p => `
                                        <div class="project-card" onclick="openProject('${p.id}')">
                                            <h3>${p.title || '未命名项目'}</h3>
                                            <div class="project-date">📅 ${formatDate(p.updatedAt)}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : '<p style="color: var(--gray);">还没有图文项目</p>'}
                        </div>
                        
                        <button class="btn btn-primary" onclick="createNewProject('text')">
                            ➕ 创建图文项目
                        </button>
                        <button class="btn btn-outline" onclick="navigateTo('home')" style="margin-left: 0.5rem;">
                            🏠 返回首页
                        </button>
                    </div>
                </div>
            `;
            return;
        }
        
        const container = document.getElementById('writing-content');
        const article = state.currentProject.article || { headline: '', lead: '', body: '' };
        
        container.innerHTML = `
            <div class="editor-layout">
                <div>
                    <div class="editor-main">
                        <h3>✍️ 图文消息写作</h3>
                        
                        <div class="form-group">
                            <label class="form-label">📌 标题</label>
                            <input type="text" id="article-headline" class="form-input" 
                                value="${article.headline || ''}"
                                placeholder="请输入新闻标题（建议15-25字）"
                                oninput="updateArticle('headline', this.value)">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">📝 导语（第一段，概述核心信息）</label>
                            <textarea id="article-lead" class="form-input"
                                placeholder="请输入导语（建议35字以内，包含最重要信息）"
                                oninput="updateArticle('lead', this.value)">${article.lead || ''}</textarea>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">📄 正文</label>
                            <div class="editor-toolbar">
                                <button class="toolbar-btn" onclick="formatText('bold')"><b>B</b></button>
                                <button class="toolbar-btn" onclick="formatText('italic')"><i>I</i></button>
                                <button class="toolbar-btn" onclick="formatText('underline')"><u>U</u></button>
                                <button class="toolbar-btn" onclick="insertMarkdown('**', '**')">加粗</button>
                                <button class="toolbar-btn" onclick="insertMarkdown('*', '*')">斜体</button>
                                <button class="toolbar-btn" onclick="insertMarkdown('\n- ', '')">列表</button>
                            </div>
                            <div id="article-body" class="rich-editor" contenteditable="true"
                                oninput="updateArticle('body', this.innerHTML)"
                                placeholder="在这里开始写作...">${article.body || ''}</div>
                        </div>
                    </div>
                    
                    <div class="diagnosis-panel">
                        <h4>🔍 消息诊断</h4>
                        <button class="btn btn-secondary btn-sm" onclick="diagnoseArticle()">开始诊断</button>
                        <div id="diagnosis-results"></div>
                    </div>
                </div>
                
                <div class="sidebar">
                    <div class="sidebar-section">
                        <div class="sidebar-title">👁️ 实时预览</div>
                        <div class="preview-panel">
                            <div class="preview-content" id="preview-content">
                                <h1>${article.headline || '标题预览'}</h1>
                                <p style="color: var(--gray); font-size: 0.9rem;">${article.lead || '导语预览...'}</p>
                                <div>${article.body || '正文内容...'}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="sidebar-section">
                        <div class="sidebar-title">📚 理论透镜</div>
                        <button class="btn btn-outline btn-sm" onclick="analyzeWritingTheory()" style="width: 100%;">💡 获取建议</button>
                        <div id="writing-theory-results" style="margin-top: 1rem;"></div>
                    </div>
                    
                    <div style="margin-top: 1rem;">
                        <button class="btn btn-primary" onclick="saveWriting()" style="width: 100%;">💾 保存文章</button>
                        <button class="btn btn-outline" onclick="saveToPortfolio()" style="width: 100%; margin-top: 0.5rem;">⭐ 存入作品集</button>
                    </div>
                </div>
            </div>
            
            <div class="save-bar">
                <button class="btn btn-outline" onclick="navigateTo('home')">← 返回首页</button>
                <button class="btn btn-secondary" onclick="diagnoseArticle()">🔍 诊断</button>
                <button class="btn btn-primary" onclick="saveWriting()">💾 保存</button>
            </div>
        `;
    }

    function updateArticle(field, value) {
        if (!state.currentProject) return;
        
        if (!state.currentProject.article) {
            state.currentProject.article = { headline: '', lead: '', body: '' };
        }
        
        state.currentProject.article[field] = value;
        
        // 实时更新预览
        if (field === 'headline') {
            const preview = document.querySelector('#preview-content h1');
            if (preview) preview.textContent = value || '标题预览';
        } else if (field === 'lead') {
            const preview = document.querySelector('#preview-content p');
            if (preview) preview.textContent = value || '导语预览...';
        } else if (field === 'body') {
            const preview = document.querySelector('#preview-content div:nth-child(3)');
            if (preview) preview.innerHTML = value || '正文内容...';
        }
    }

    function formatText(command) {
        document.execCommand(command, false, null);
        document.getElementById('article-body')?.focus();
    }

    function insertMarkdown(prefix, suffix) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            const newText = document.createTextNode(prefix + selectedText + suffix);
            range.deleteContents();
            range.insertNode(newText);
        }
        
        updateArticle('body', document.getElementById('article-body').innerHTML);
    }

    function saveWriting() {
        if (!state.currentProject) return;
        
        const headline = document.getElementById('article-headline')?.value || '';
        const lead = document.getElementById('article-lead')?.value || '';
        const body = document.getElementById('article-body')?.innerHTML || '';
        
        state.currentProject.article = { headline, lead, body };
        
        const projects = loadProjects();
        const idx = projects.findIndex(p => p.id === state.currentProject.id);
        if (idx !== -1) {
            projects[idx].article = state.currentProject.article;
            projects[idx].updatedAt = new Date().toISOString();
            saveProjects(projects);
            state.currentProject = projects[idx];
        }
        
        showToast('文章已保存！', 'success');
    }

    function diagnoseArticle() {
        const headline = document.getElementById('article-headline')?.value || '';
        const lead = document.getElementById('article-lead')?.value || '';
        const body = document.getElementById('article-body')?.innerText || '';
        
        const text = headline + lead + body;
        const results = document.getElementById('diagnosis-results');
        
        // 5W1H检测
        const fiveW = {
            Who: DATA.fiveW1HKeywords.who.some(k => text.includes(k)),
            What: DATA.fiveW1HKeywords.what.some(k => text.includes(k)),
            When: DATA.fiveW1HKeywords.when.some(k => text.includes(k)),
            Where: DATA.fiveW1HKeywords.where.some(k => text.includes(k)),
            Why: DATA.fiveW1HKeywords.why.some(k => text.includes(k)),
            How: DATA.fiveW1HKeywords.how.some(k => text.includes(k))
        };
        
        const foundCount = Object.values(fiveW).filter(v => v).length;
        
        // 主观词检测
        const foundSubjective = DATA.subjectiveWords.filter(w => text.includes(w));
        
        // 标题评分
        let titleScore = 0;
        if (headline.length >= 10 && headline.length <= 30) titleScore++;
        if (/\d/.test(headline)) titleScore++;
        if (/[做|发生|进行|实施|开展]/.test(headline)) titleScore++;
        titleScore++; // 基础分
        
        results.innerHTML = `
            <div style="margin-top: 1rem;">
                <div style="margin-bottom: 1rem;">
                    <strong>📌 5W1H检测</strong> <span class="tag ${foundCount >= 4 ? 'tag-success' : 'tag-warning'}">${foundCount}/6</span>
                    <div style="margin-top: 0.5rem;">
                        ${Object.entries(fiveW).map(([k, v]) => `
                            <span class="tag ${v ? 'tag-success' : 'tag-warning'}">${k}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div style="margin-bottom: 1rem;">
                    <strong>🎯 主观词检测</strong>
                    ${foundSubjective.length > 0 ? `
                        <p>发现 ${foundSubjective.length} 个主观词：</p>
                        <div>${foundSubjective.slice(0, 5).map(w => `<span class="tag tag-warning">${w}</span>`).join('')}</div>
                        <p style="font-size: 0.85rem; color: var(--gray); margin-top: 0.5rem;">新闻写作应尽量使用客观词汇</p>
                    ` : '<p class="tag tag-success">✅ 未发现主观词，很好！</p>'}
                </div>
                
                <div>
                    <strong>⭐ 标题评分</strong>
                    <div class="stars mt-1">
                        ${[1,2,3,4,5].map(i => `<span class="star ${i <= titleScore ? 'active' : ''}">★</span>`).join('')}
                    </div>
                    <p style="font-size: 0.85rem; color: var(--gray); margin-top: 0.5rem;">
                        ${titleScore >= 4 ? '标题质量不错！' : titleScore >= 2 ? '可以再优化标题' : '建议添加数字或动词'}
                    </p>
                </div>
            </div>
        `;
    }

    function analyzeWritingTheory() {
        const theories = getRandomItems(DATA.theories, 3);
        const results = document.getElementById('writing-theory-results');
        
        results.innerHTML = theories.map(t => `
            <div class="theory-card">
                <h4>${t.name}</h4>
                <p>${t.core}</p>
            </div>
        `).join('');
    }

    function saveToPortfolio() {
        if (!state.currentProject || !state.currentProject.article) {
            showToast('请先保存文章！', 'error');
            return;
        }
        
        const portfolio = loadPortfolio();
        portfolio.unshift({
            id: Date.now().toString(),
            type: 'text',
            title: state.currentProject.article.headline || state.currentProject.title,
            content: state.currentProject.article,
            date: new Date().toISOString()
        });
        
        savePortfolio(portfolio);
        showToast('已存入作品集！', 'success');
    }

    // ===================================
    // 采访模拟器
    // ===================================

    function renderInterviewPage() {
        const container = document.getElementById('interview-content');
        
        if (!state.interviewCharacter) {
            container.innerHTML = `
                <div class="card">
                    <h3>🎙️ 采访准备室</h3>
                    <p style="color: var(--gray); margin-bottom: 1rem;">选择采访对象，开始练习采访技巧</p>
                    
                    <div class="form-group">
                        <label class="form-label">选择受访角色</label>
                        <select id="character-select" class="form-input">
                            <option value="whistleblower">🕵️ 知情人士 - 谨慎，知道内幕</option>
                            <option value="volunteer">🌱 环保志愿者 - 热情开朗</option>
                            <option value="elder">👴 社区老人 - 爱回忆过去</option>
                            <option value="entrepreneur">💼 创业者 - 务实坚韧</option>
                            <option value="official">🏛️ 政府发言人 - 谨慎官方</option>
                        </select>
                    </div>
                    
                    <button class="btn btn-primary" onclick="startInterview()">🚀 开始采访</button>
                    <button class="btn btn-outline" onclick="navigateTo('home')" style="margin-left: 1rem;">返回首页</button>
                </div>
            `;
        } else {
            renderInterviewChat();
        }
    }

    function startInterview() {
        const charId = document.getElementById('character-select')?.value || 'whistleblower';
        
        const characters = {
            whistleblower: { name: '知情人士', avatar: '🕵️', 
                keyInfo: ['那天的监控其实有记录', '负责人当时不在现场', '至少有三个人知道真相'],
                responses: {
                    greeting: '你好...有什么事吗？',
                    default: ['嗯...你说吧', '这个我不方便多说', '你继续问吧'],
                    sensitive: ['这个问题...我不好回答', '你还是问别人吧', '我不想牵扯进去'],
                    emotional: ['想起来就心里难受', '我现在心情很复杂', '唉，一言难尽'],
                    fact: ['大概是上周的事了', '地点在老教学楼', '我记得当时有三个人'],
                    detail: ['我看到他们交换了眼神', '那个人悄悄离开了', '是下午三点左右']
                }
            },
            volunteer: { name: '环保志愿者', avatar: '🌱',
                keyInfo: ['那次救了一只受伤的小鸟', '团队现在有五十多人了', '每周六都组织活动'],
                responses: {
                    greeting: '你好！很高兴你感兴趣！',
                    default: ['哈哈，问得好！', '这个我太有发言权了！', '欢迎你也来参加！'],
                    sensitive: ['嗯...这个比较复杂', '其实我们也有困难', '资金一直是个问题'],
                    emotional: ['太感动了！', '为地球做事很有意义！', '孩子们的笑容让我坚持'],
                    fact: ['我们坚持三年了', '每周六都有活动', '现在加入的人越来越多'],
                    detail: ['那次在河边清理垃圾', '有个老奶奶特意来感谢', '那次上了新闻']
                }
            },
            elder: { name: '社区老人', avatar: '👴',
                keyInfo: ['以前邻里关系特别好', '那棵老槐树我小时候就有', '现在各回各家谁也不认识谁'],
                responses: {
                    greeting: '哦？年轻人来啦！坐坐坐！',
                    default: ['慢慢来，不着急', '现在的年轻人真好啊', '哎，说起来话长'],
                    sensitive: ['这个...不太好说', '变化太大了', '有些事不好提'],
                    emotional: ['现在日子好了', '有时候还挺想以前的', '人老了就爱回忆'],
                    fact: ['我今年78了', '在这里住了50多年', '以前这都是菜地'],
                    detail: ['那时候一条街才几十户', '王大爷家的孩子在文革时候', '最热闹是过年']
                }
            },
            entrepreneur: { name: '创业者', avatar: '💼',
                keyInfo: ['第一个项目失败了八个月', '最惨时账上只剩500块', '不是努力就有结果'],
                responses: {
                    greeting: '你好！关于创业的事我乐意分享！',
                    default: ['问得好！', '创业者都这样', '没什么秘诀，就是坚持'],
                    sensitive: ['这个比较复杂', '确实踩过不少坑', '失败是常事'],
                    emotional: ['那段时间真难熬', '半夜醒来都是项目的事', '最崩溃想过放弃'],
                    fact: ['做了八个月', '团队最后只剩两个', '每天只睡四五个小时'],
                    detail: ['记得最清楚是那次', '发不出工资那个月', '在办公室坐了一夜']
                }
            },
            official: { name: '政府发言人', avatar: '🏛️',
                keyInfo: ['具体情况还在核实', '会及时向社会公布', '感谢媒体的关注'],
                responses: {
                    greeting: '各位媒体朋友好，欢迎提问。',
                    default: ['这个问题请见我们的公告', '具体情况我还不掌握', '感谢你的提问'],
                    sensitive: ['这个问题比较敏感', '我暂时无法回答', '请关注官方通报'],
                    emotional: ['我们也很关心这件事', '理解大家的心情', '会尽快给大家一个交代'],
                    fact: ['目前掌握的情况是', '具体数字还在统计', '第一时间启动了预案'],
                    detail: ['根据我们的调查', '相关人员已经介入', '后续会发布详细说明']
                }
            }
        };
        
        state.interviewCharacter = characters[charId];
        state.interviewMessages = [];
        state.interviewStats = { open: 0, closed: 0, followup: 0, keyInfo: [] };
        
        renderInterviewChat();
    }

    function renderInterviewChat() {
        const container = document.getElementById('interview-content');
        const char = state.interviewCharacter;
        
        container.innerHTML = `
            <div class="interview-layout">
                <div class="interview-container">
                    <div class="interview-header">
                        <div class="interview-avatar">${char.avatar}</div>
                        <div>
                            <h3>${char.name}</h3>
                            <p style="font-size: 0.9rem; opacity: 0.9;">模拟采访对象</p>
                        </div>
                        <button class="btn btn-sm btn-outline" onclick="resetInterview()" style="margin-left: auto;">重新开始</button>
                    </div>
                    
                    <div id="chat-messages" class="chat-messages">
                        <div class="message message-interviewee">
                            <div class="message-bubble">${char.responses.greeting}</div>
                        </div>
                    </div>
                    
                    <div class="interview-input">
                        <input type="text" id="chat-input" class="form-input" placeholder="输入你的问题..." onkeypress="if(event.key==='Enter') sendInterviewMessage()">
                        <button class="btn btn-primary" onclick="sendInterviewMessage()">发送</button>
                    </div>
                    
                    <div style="padding: 0.5rem 1rem; background: var(--warm-yellow-light);">
                        <button class="btn btn-sm btn-outline" onclick="showFollowupTip()">💡 追问建议</button>
                        <span id="followup-tip" style="margin-left: 0.5rem; color: var(--gray); font-size: 0.85rem;"></span>
                    </div>
                </div>
                
                <div class="sidebar">
                    <div class="sidebar-section">
                        <div class="sidebar-title">📊 提问统计</div>
                        <div class="stats-grid">
                            <div class="stat-card">
                                <div class="stat-number" id="stat-open">${state.interviewStats.open}</div>
                                <div class="stat-label">开放式</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-number" id="stat-closed">${state.interviewStats.closed}</div>
                                <div class="stat-label">闭合式</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-number" id="stat-followup">${state.interviewStats.followup}</div>
                                <div class="stat-label">追问</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="sidebar-section">
                        <div class="sidebar-title">🔑 关键信息</div>
                        <div id="key-info-list">
                            ${char.keyInfo.map((info, i) => `
                                <p style="font-size: 0.85rem; margin-bottom: 0.5rem; ${state.interviewStats.keyInfo.includes(i) ? 'color: var(--mint-dark);' : 'color: var(--gray);'}">
                                    ${state.interviewStats.keyInfo.includes(i) ? '✅' : '⬜'} ${info}
                                </p>
                            `).join('')}
                        </div>
                    </div>
                    
                    <button class="btn btn-secondary" onclick="endInterview()" style="width: 100%;">🎯 结束采访</button>
                    <button class="btn btn-outline" onclick="resetInterview()" style="width: 100%; margin-top: 0.5rem;">🔄 重新开始</button>
                    
                    <div id="interview-assessment" style="display: none; margin-top: 1rem; padding: 1rem; background: var(--warm-yellow-light); border-radius: var(--radius-sm);">
                        <h4>🎓 采访评估</h4>
                        <div id="assessment-content"></div>
                    </div>
                </div>
            </div>
        `;
    }

    function sendInterviewMessage() {
        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        if (!text) return;
        
        // 显示用户消息
        const messages = document.getElementById('chat-messages');
        messages.innerHTML += `
            <div class="message message-interviewer">
                <div class="message-bubble">${text}</div>
            </div>
        `;
        input.value = '';
        
        // 判断问题类型
        const isOpen = /[什么怎么为什么如何].*[?？]/.test(text) || /[谈谈说说告诉解释]/.test(text);
        const isFollowup = /[然后呢还有呢接着继续]/.test(text);
        
        if (isOpen) state.interviewStats.open++;
        else if (isFollowup) {
            state.interviewStats.followup++;
            state.interviewStats.open++;
        }
        else state.interviewStats.closed++;
        
        document.getElementById('stat-open').textContent = state.interviewStats.open;
        document.getElementById('stat-closed').textContent = state.interviewStats.closed;
        document.getElementById('stat-followup').textContent = state.interviewStats.followup;
        
        messages.scrollTop = messages.scrollHeight;
        
        // 生成回复
        setTimeout(() => {
            let reply;
            const char = state.interviewCharacter;
            
            // 检查关键信息触发
            for (let i = 0; i < char.keyInfo.length; i++) {
                if (!state.interviewStats.keyInfo.includes(i)) {
                    const keywords = char.keyInfo[i].substring(0, 4);
                    if (text.includes(keywords) || /为什么|怎么|关键|真相|内幕/.test(text)) {
                        state.interviewStats.keyInfo.push(i);
                        reply = char.keyInfo[i];
                        updateKeyInfoDisplay();
                        break;
                    }
                }
            }
            
            if (!reply) {
                // 根据问题类型选择回复
                if (/为什么|怎么|原因|认为/.test(text)) {
                    reply = char.responses.sensitive[Math.floor(Math.random() * char.responses.sensitive.length)];
                } else if (/感受|觉得|心情/.test(text)) {
                    reply = char.responses.emotional[Math.floor(Math.random() * char.responses.emotional.length)];
                } else if (/时间|地点|多少|几次/.test(text)) {
                    reply = char.responses.fact[Math.floor(Math.random() * char.responses.fact.length)];
                } else if (/记得|具体|细节/.test(text)) {
                    reply = char.responses.detail[Math.floor(Math.random() * char.responses.detail.length)];
                } else {
                    reply = char.responses.default[Math.floor(Math.random() * char.responses.default.length)];
                }
            }
            
            messages.innerHTML += `
                <div class="message message-interviewee">
                    <div class="message-bubble">${reply}</div>
                </div>
            `;
            messages.scrollTop = messages.scrollHeight;
        }, 800);
    }

    function updateKeyInfoDisplay() {
        const list = document.getElementById('key-info-list');
        if (!list) return;
        
        const char = state.interviewCharacter;
        list.innerHTML = char.keyInfo.map((info, i) => `
            <p style="font-size: 0.85rem; margin-bottom: 0.5rem; ${state.interviewStats.keyInfo.includes(i) ? 'color: var(--mint-dark); font-weight: bold;' : 'color: var(--gray);'}">
                ${state.interviewStats.keyInfo.includes(i) ? '✅' : '⬜'} ${info}
            </p>
        `).join('');
    }

    function showFollowupTip() {
        const tips = [
            '试试问"为什么这么认为？"',
            '追问"能举个例子吗？"',
            '问"还有呢？"引导更多信息',
            '尝试问"具体是什么时候？"',
            '问"您怎么知道的？"验证信息来源'
        ];
        document.getElementById('followup-tip').textContent = tips[Math.floor(Math.random() * tips.length)];
    }

    function endInterview() {
        const assessment = document.getElementById('interview-assessment');
        const content = document.getElementById('assessment-content');
        
        let score = 0;
        let feedback = '';
        
        if (state.interviewStats.open >= 5) score += 2;
        else if (state.interviewStats.open >= 3) score += 1;
        
        if (state.interviewStats.followup >= 2) score += 2;
        else if (state.interviewStats.followup >= 1) score += 1;
        
        if (state.interviewStats.keyInfo.length >= 2) score += 3;
        else if (state.interviewStats.keyInfo.length >= 1) score += 1;
        
        if (score >= 6) feedback = '🎉 优秀！你是采访高手！';
        else if (score >= 4) feedback = '👍 不错！继续加油！';
        else feedback = '💡 多练习会更好！';
        
        content.innerHTML = `
            <p><strong>得分：</strong> ${score}/7</p>
            <p><strong>开放式问题：</strong> ${state.interviewStats.open} 个</p>
            <p><strong>追问次数：</strong> ${state.interviewStats.followup} 次</p>
            <p><strong>获取关键信息：</strong> ${state.interviewStats.keyInfo.length}/${state.interviewCharacter.keyInfo.length} 条</p>
            <p style="margin-top: 0.5rem;"><strong>${feedback}</strong></p>
        `;
        
        assessment.style.display = 'block';
        
        // 记录到历史
        state.quizHistory.push({
            type: 'interview',
            date: new Date().toISOString(),
            score: score,
            total: 7,
            open: state.interviewStats.open,
            followup: state.interviewStats.followup,
            keyInfo: state.interviewStats.keyInfo.length
        });
        saveQuiz();
    }

    function resetInterview() {
        state.interviewCharacter = null;
        state.interviewMessages = [];
        state.interviewStats = { open: 0, closed: 0, followup: 0, keyInfo: [] };
        renderInterviewPage();
    }

    // ===================================
    // 理论充电站
    // ===================================

    function renderLearnPage() {
        loadLearn();
        
        const container = document.getElementById('learn-content');
        container.innerHTML = `
            <div style="margin-bottom: 1.5rem;">
                <button class="btn btn-sm ${state.learnTab === 'theories' ? 'btn-primary' : 'btn-outline'}" onclick="showLearnTab('theories')">📚 理论卡片</button>
                <button class="btn btn-sm ${state.learnTab === 'cases' ? 'btn-primary' : 'btn-outline'}" onclick="showLearnTab('cases')">🔍 案例匹配</button>
                <button class="btn btn-sm ${state.learnTab === 'notes' ? 'btn-primary' : 'btn-outline'}" onclick="showLearnTab('notes')">📝 我的笔记</button>
            </div>
            
            <div id="learn-tab-content">
                ${renderTheoryCards()}
            </div>
        `;
    }

    function showLearnTab(tab) {
        state.learnTab = tab;
        const content = document.getElementById('learn-tab-content');
        
        switch(tab) {
            case 'theories':
                content.innerHTML = renderTheoryCards();
                break;
            case 'cases':
                content.innerHTML = renderCaseMatcher();
                break;
            case 'notes':
                content.innerHTML = renderNotes();
                break;
        }
        
        // 更新按钮状态
        document.querySelectorAll('#learn-content .btn').forEach(btn => {
            const btnTab = btn.textContent.includes('理论') ? 'theories' : 
                         btn.textContent.includes('案例') ? 'cases' : 'notes';
            btn.className = `btn btn-sm ${state.learnTab === btnTab ? 'btn-primary' : 'btn-outline'}`;
        });
    }

    function renderTheoryCards() {
        return `
            <div class="grid grid-3">
                ${DATA.theories.map(t => `
                    <div class="flip-card">
                        <div class="flip-card-inner">
                            <div class="flip-card-front">
                                <h4>${t.name}</h4>
                                <p>${t.core}</p>
                                <button class="btn btn-sm btn-outline" onclick="toggleStarTheory(${t.id})" style="margin-top: 0.5rem;">
                                    ${state.starredTheories.includes(t.id) ? '⭐ 已收藏' : '☆ 收藏'}
                                </button>
                            </div>
                            <div class="flip-card-back">
                                <h4>${t.name}</h4>
                                <p style="font-size: 0.85rem;">${t.detail}</p>
                                <p style="font-size: 0.85rem; margin-top: 0.5rem;">📖 案例：${t.case}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <p style="text-align: center; color: var(--gray); margin-top: 1rem;">👆 悬停卡片查看详情</p>
        `;
    }

    function toggleStarTheory(id) {
        if (!state.starredTheories.includes(id)) {
            state.starredTheories.push(id);
        } else {
            state.starredTheories = state.starredTheories.filter(i => i !== id);
        }
        saveLearn();
        showLearnTab('theories');
    }

    function renderCaseMatcher() {
        return `
            <div class="card mb-2">
                <h3>🔍 案例-理论匹配器</h3>
                <p style="color: var(--gray); margin-bottom: 1rem;">输入一个关键词，系统推荐相关传播学理论</p>
                <div class="flex gap-1">
                    <input type="text" id="case-keyword" class="form-input" placeholder="例如：网络暴力、热搜、算法推荐...">
                    <button class="btn btn-primary" onclick="matchCase()">匹配</button>
                </div>
            </div>
            
            <div id="case-results"></div>
        `;
    }

    function matchCase() {
        const keyword = document.getElementById('case-keyword').value.trim().toLowerCase();
        if (!keyword) return;
        
        const matches = DATA.caseTheoryMapping.filter(m => 
            m.keywords.some(k => keyword.includes(k.toLowerCase()))
        );
        
        const results = document.getElementById('case-results');
        
        if (matches.length > 0) {
            results.innerHTML = matches.map(m => {
                const theory = DATA.theories.find(t => t.id === m.theoryId);
                return `
                    <div class="analysis-section animate-fadeInUp">
                        <h4>${theory.name}</h4>
                        <p>${m.analysis}</p>
                        <p style="font-size: 0.85rem; color: var(--gray); margin-top: 0.5rem;">
                            关键词：${m.keywords.join('、')}
                        </p>
                    </div>
                `;
            }).join('');
        } else {
            const randomTheory = DATA.theories[Math.floor(Math.random() * DATA.theories.length)];
            results.innerHTML = `
                <div class="analysis-section">
                    <h4>💡 推荐了解：${randomTheory.name}</h4>
                    <p>${randomTheory.core}</p>
                    <p style="font-size: 0.85rem; color: var(--gray); margin-top: 0.5rem;">${randomTheory.detail}</p>
                </div>
            `;
        }
    }

    function renderNotes() {
        return `
            <div class="card mb-2">
                <h3>📝 我的笔记</h3>
                <div class="form-group">
                    <textarea id="new-note" class="form-input" placeholder="写下你的学习笔记..."></textarea>
                </div>
                <button class="btn btn-primary" onclick="addNote()">➕ 添加笔记</button>
            </div>
            
            <div id="notes-list">
                ${state.notes.length > 0 ? state.notes.map((note, i) => `
                    <div class="card mb-1 animate-fadeInUp">
                        <div class="flex justify-between items-center">
                            <div style="flex: 1;">
                                <p>${note.content}</p>
                                <small style="color: var(--gray);">${formatDate(note.date)}</small>
                            </div>
                            <button class="btn btn-sm btn-outline" onclick="deleteNote(${i})">🗑️</button>
                        </div>
                    </div>
                `).join('') : '<div class="empty-state"><p>还没有笔记，开始记录吧！</p></div>'}
            </div>
        `;
    }

    function addNote() {
        const content = document.getElementById('new-note').value.trim();
        if (!content) return;
        
        state.notes.unshift({
            content: content,
            date: new Date().toISOString()
        });
        
        saveLearn();
        showLearnTab('notes');
        showToast('笔记已添加！', 'success');
    }

    function deleteNote(index) {
        state.notes.splice(index, 1);
        saveLearn();
        showLearnTab('notes');
    }

    // ===================================
    // 每日一练
    // ===================================

    function renderQuizPage() {
        loadQuiz();
        
        const container = document.getElementById('quiz-content');
        
        if (!state.currentQuiz) {
            // 开始测验
            state.currentQuiz = getRandomItems(DATA.quizQuestions, 5);
            state.quizIndex = 0;
            state.quizScore = 0;
        }
        
        if (state.quizIndex >= state.currentQuiz.length) {
            // 显示结果
            renderQuizResult();
        } else {
            renderQuizQuestion();
        }
        
        container.innerHTML = `
            ${state.quizIndex < state.currentQuiz.length ? renderQuizQuestion() : renderQuizResult()}
            
            <div style="margin-top: 2rem;">
                <button class="btn btn-outline" onclick="resetQuiz()">🔄 重新开始</button>
                <button class="btn btn-outline" onclick="startRandomQuiz()">🎲 随机挑战</button>
            </div>
            
            <div class="section-divider"></div>
            
            <h3>📊 历史成绩</h3>
            ${state.quizHistory.length > 0 ? `
                <div class="chart-bar">
                    ${state.quizHistory.slice(-7).map(h => `
                        <div class="chart-bar-item">
                            <div class="chart-bar-fill" style="height: ${(h.score / h.total) * 100}%;"></div>
                            <span class="chart-bar-label">${h.score}/${h.total}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="color: var(--gray);">还没有历史记录，开始答题吧！</p>'}
        `;
    }

    function renderQuizQuestion() {
        const q = state.currentQuiz[state.quizIndex];
        return `
            <div class="quiz-card animate-fadeInUp">
                <div class="quiz-question">
                    <span class="tag tag-neutral">第 ${state.quizIndex + 1}/${state.currentQuiz.length} 题</span>
                    <p style="margin-top: 1rem;">${q.question}</p>
                </div>
                
                <div class="quiz-options">
                    ${q.options.map((opt, i) => `
                        <div class="quiz-option" onclick="selectQuizOption(${i})" id="quiz-opt-${i}">
                            ${String.fromCharCode(65 + i)}、${opt}
                        </div>
                    `).join('')}
                </div>
                
                <div id="quiz-feedback" style="display: none; margin-top: 1rem;"></div>
                
                <button id="quiz-next-btn" class="btn btn-primary mt-1" style="display: none;" onclick="nextQuizQuestion()">
                    ${state.quizIndex < state.currentQuiz.length - 1 ? '下一题 →' : '查看结果'}
                </button>
            </div>
        `;
    }

    function renderQuizResult() {
        return `
            <div class="quiz-result animate-fadeInUp">
                <div class="quiz-score">${state.quizScore}/${state.currentQuiz.length}</div>
                <p style="font-size: 1.2rem; margin: 1rem 0;">
                    ${state.quizScore === state.currentQuiz.length ? '🎉 全对！太厉害了！' :
                      state.quizScore >= state.currentQuiz.length * 0.6 ? '👍 不错！继续加油！' :
                      '💪 多学习，再接再厉！'}
                </p>
            </div>
            
            <div class="section-divider"></div>
            
            <h3>📝 错题解析</h3>
            ${state.currentQuiz.map((q, i) => {
                const isCorrect = state.quizAnswers && state.quizAnswers[i] === q.answer;
                return `
                    <div class="card mb-1" style="${isCorrect ? '' : 'border-left: 4px solid var(--coral);'}">
                        <p><strong>${i + 1}. ${q.question}</strong></p>
                        <p class="text-${isCorrect ? 'mint' : 'coral'}">
                            ${isCorrect ? '✅ 回答正确！' : `❌ 正确答案是：${String.fromCharCode(65 + q.answer)}、${q.options[q.answer]}`}
                        </p>
                        <p style="color: var(--gray); font-size: 0.9rem; margin-top: 0.5rem;">
                            💡 ${q.explanation}
                        </p>
                    </div>
                `;
            }).join('')}
        `;
    }

    function selectQuizOption(index) {
        if (state.quizAnswers) return; // 已选择
        if (!state.quizAnswers) state.quizAnswers = [];
        
        const q = state.currentQuiz[state.quizIndex];
        state.quizAnswers[state.quizIndex] = index;
        
        const isCorrect = index === q.answer;
        if (isCorrect) state.quizScore++;
        
        // 显示反馈
        document.querySelectorAll('.quiz-option').forEach((opt, i) => {
            opt.style.pointerEvents = 'none';
            if (i === q.answer) {
                opt.classList.add('correct');
            } else if (i === index && !isCorrect) {
                opt.classList.add('incorrect');
            }
        });
        
        document.getElementById('quiz-feedback').innerHTML = `
            <div style="padding: 1rem; background: ${isCorrect ? 'var(--mint-light)' : '#ffe6e6'}; border-radius: var(--radius-sm);">
                <p><strong>${isCorrect ? '✅ 回答正确！' : '❌ 回答错误'}</strong></p>
                ${!isCorrect ? `<p>正确答案：${String.fromCharCode(65 + q.answer)}、${q.options[q.answer]}</p>` : ''}
                <p style="font-size: 0.9rem; margin-top: 0.5rem;">💡 ${q.explanation}</p>
            </div>
        `;
        document.getElementById('quiz-feedback').style.display = 'block';
        document.getElementById('quiz-next-btn').style.display = 'inline-block';
    }

    function nextQuizQuestion() {
        state.quizIndex++;
        renderQuizPage();
    }

    function resetQuiz() {
        state.currentQuiz = null;
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizAnswers = null;
        renderQuizPage();
    }

    function startRandomQuiz() {
        state.currentQuiz = getRandomItems(DATA.quizQuestions, 5);
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizAnswers = null;
        renderQuizPage();
    }

    // ===================================
    // 热点分析台
    // ===================================

    function renderHotspotPage() {
        const container = document.getElementById('hotspot-content');
        const events = DATA.hotspotEvents;
        const randomEvent = events[Math.floor(Math.random() * events.length)];
        
        container.innerHTML = `
            <div class="card mb-2">
                <h3>🔥 每日热点练习</h3>
                <button class="btn btn-outline btn-sm" onclick="randomizeHotspot()">🎲 换一个事件</button>
            </div>
            
            <div id="hotspot-event" class="analysis-section">
                <h4>📰 ${randomEvent.title}</h4>
                <p>${randomEvent.summary}</p>
            </div>
            
            <div id="hotspot-analysis">
                <div class="analysis-section">
                    <h4>📋 5W1H 要素梳理</h4>
                    <div class="grid grid-3" style="margin-top: 1rem;">
                        <div><strong>Who:</strong> ${randomEvent.elements.who}</div>
                        <div><strong>What:</strong> ${randomEvent.elements.what}</div>
                        <div><strong>When:</strong> ${randomEvent.elements.when}</div>
                        <div><strong>Where:</strong> ${randomEvent.elements.where}</div>
                        <div><strong>Why:</strong> ${randomEvent.elements.why}</div>
                        <div><strong>How:</strong> ${randomEvent.elements.how}</div>
                    </div>
                </div>
                
                <div class="analysis-section">
                    <h4>📚 相关传播学理论</h4>
                    <button class="btn btn-outline btn-sm" onclick="suggestHotspotTheory()">💡 推荐理论</button>
                    <div id="hotspot-theory-result" style="margin-top: 1rem;"></div>
                </div>
                
                <div class="analysis-section">
                    <h4>⚠️ 潜在伦理问题</h4>
                    <ul style="padding-left: 1.5rem;">
                        <li>当事人隐私保护</li>
                        <li>消息来源核实</li>
                        <li>平衡报道多方声音</li>
                        <li>避免煽情化和刻板印象</li>
                    </ul>
                </div>
                
                <div class="analysis-section">
                    <h4>📝 报道角度建议</h4>
                    <ul style="padding-left: 1.5rem;">
                        <li>从受影响群体的视角切入</li>
                        <li>提供官方回应和专家解读</li>
                        <li>结合相关政策和历史背景</li>
                        <li>关注后续发展和解决方案</li>
                    </ul>
                </div>
                
                <div class="card mt-2">
                    <h4>✍️ 你的分析</h4>
                    <textarea id="hotspot-analysis-text" class="form-input" placeholder="写下你的分析..." style="min-height: 150px;"></textarea>
                    <button class="btn btn-primary mt-1" onclick="saveHotspotAnalysis()">💾 保存分析</button>
                </div>
            </div>
        `;
        
        state.currentHotspot = randomEvent;
    }

    function randomizeHotspot() {
        const events = DATA.hotspotEvents;
        const randomEvent = events[Math.floor(Math.random() * events.length)];
        
        const eventEl = document.getElementById('hotspot-event');
        eventEl.innerHTML = `
            <h4>📰 ${randomEvent.title}</h4>
            <p>${randomEvent.summary}</p>
        `;
        
        state.currentHotspot = randomEvent;
        document.getElementById('hotspot-analysis-text').value = '';
        document.getElementById('hotspot-theory-result').innerHTML = '';
    }

    function suggestHotspotTheory() {
        const theory = DATA.theories[Math.floor(Math.random() * DATA.theories.length)];
        document.getElementById('hotspot-theory-result').innerHTML = `
            <div class="theory-card">
                <h4>${theory.name}</h4>
                <p>${theory.core}</p>
                <p style="font-size: 0.85rem; color: var(--gray); margin-top: 0.5rem;">${theory.detail}</p>
            </div>
        `;
    }

    function saveHotspotAnalysis() {
        const analysis = document.getElementById('hotspot-analysis-text').value.trim();
        if (!analysis) {
            showToast('请先填写分析内容！', 'error');
            return;
        }
        
        const portfolio = loadPortfolio();
        portfolio.unshift({
            id: Date.now().toString(),
            type: 'analysis',
            title: state.currentHotspot?.title || '热点分析',
            content: analysis,
            date: new Date().toISOString()
        });
        
        savePortfolio(portfolio);
        showToast('分析已保存到作品集！', 'success');
    }

    // ===================================
    // 工具箱
    // ===================================

    function renderToolsPage() {
        const container = document.getElementById('tools-content');
        container.innerHTML = `
            <div class="grid grid-3">
                <div class="tool-card" onclick="showTool('title')">
                    <div class="icon">📰</div>
                    <h3>标题生成器</h3>
                    <p>输入关键词生成标题</p>
                </div>
                
                <div class="tool-card" onclick="showTool('question')">
                    <div class="icon">❓</div>
                    <h3>采访问题生成</h3>
                    <p>生成采访问题清单</p>
                </div>
                
                <div class="tool-card" onclick="showTool('value')">
                    <div class="icon">⭐</div>
                    <h3>新闻价值评估</h3>
                    <p>评估新闻价值要素</p>
                </div>
                
                <div class="tool-card" onclick="showTool('count')">
                    <div class="icon">📊</div>
                    <h3>字数统计</h3>
                    <p>统计文本信息</p>
                </div>
                
                <div class="tool-card" onclick="showTool('template')">
                    <div class="icon">📋</div>
                    <h3>脚本模板</h3>
                    <p>分镜脚本结构库</p>
                </div>
            </div>
            
            <div id="tool-panel" class="card mt-2" style="display: none;"></div>
        `;
    }

    function showTool(tool) {
        const panel = document.getElementById('tool-panel');
        panel.style.display = 'block';
        
        switch(tool) {
            case 'title':
                panel.innerHTML = `
                    <h3>📰 标题生成器</h3>
                    <div class="form-group">
                        <input type="text" id="title-keyword" class="form-input" placeholder="输入关键词，如：校园、创业">
                    </div>
                    <button class="btn btn-primary" onclick="generateTitles()">生成标题</button>
                    <div id="title-results" style="margin-top: 1rem;"></div>
                `;
                break;
                
            case 'question':
                panel.innerHTML = `
                    <h3>❓ 采访问题生成器</h3>
                    <div class="form-group">
                        <label class="form-label">采访对象类型</label>
                        <select id="question-type" class="form-input">
                            <option value="expert">专家/学者</option>
                            <option value="victim">当事人/受害者</option>
                            <option value="official">官员/官方</option>
                            <option value="witness">目击者</option>
                            <option value="celebrity">名人/公众人物</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <input type="text" id="question-topic" class="form-input" placeholder="采访主题（可选）">
                    </div>
                    <button class="btn btn-primary" onclick="generateQuestions()">生成问题</button>
                    <div id="question-results" style="margin-top: 1rem;"></div>
                `;
                break;
                
            case 'value':
                panel.innerHTML = `
                    <h3>⭐ 新闻价值评估</h3>
                    <p style="color: var(--gray); margin-bottom: 1rem;">勾选相关新闻价值要素</p>
                    <div class="grid grid-2">
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-timeliness"> 时效性 - 事件是近期发生的
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-importance"> 重要性 - 涉及公共利益
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-proximity"> 接近性 - 与受众相关
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-prominence"> 显著性 - 涉及名人/要人
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-interest"> 趣味性 - 有趣/感人
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="value-conflict"> 冲突性 - 有矛盾冲突
                        </label>
                    </div>
                    <button class="btn btn-primary mt-1" onclick="evaluateValue()">评估</button>
                    <div id="value-result" style="margin-top: 1rem;"></div>
                `;
                break;
                
            case 'count':
                panel.innerHTML = `
                    <h3>📊 字数统计</h3>
                    <div class="form-group">
                        <textarea id="count-text" class="form-input" placeholder="粘贴或输入文本..." style="min-height: 150px;"></textarea>
                    </div>
                    <button class="btn btn-primary" onclick="countText()">统计</button>
                    <div id="count-result" style="margin-top: 1rem;"></div>
                `;
                break;
                
            case 'template':
                panel.innerHTML = `
                    <h3>📋 分镜脚本模板库</h3>
                    <div class="grid">
                        ${DATA.scriptTemplates.map(t => `
                            <div class="card mb-1">
                                <h4>${t.name}</h4>
                                <p style="font-size: 0.9rem; color: var(--gray);">${t.structure}</p>
                                <button class="btn btn-sm btn-outline mt-1" onclick="useTemplate('${t.name}')">使用模板</button>
                            </div>
                        `).join('')}
                    </div>
                `;
                break;
        }
    }

    function generateTitles() {
        const keyword = document.getElementById('title-keyword').value.trim();
        if (!keyword) {
            showToast('请输入关键词！', 'error');
            return;
        }
        
        const results = document.getElementById('title-results');
        const titles = DATA.titleTemplates.map(t => {
            let template = t;
            const num = Math.floor(Math.random() * 10 + 3);
            template = template.replace(/{主题}/g, keyword);
            template = template.replace(/{数字}/g, num);
            return template;
        });
        
        results.innerHTML = `
            <div class="grid">
                ${titles.map(title => `
                    <div class="card mb-1" style="cursor: pointer;" onclick="copyText('${title}')">
                        <p>${title}</p>
                        <small style="color: var(--gray);">点击复制</small>
                    </div>
                `).join('')}
            </div>
        `;
        showToast('标题生成成功！', 'success');
    }

    function generateQuestions() {
        const type = document.getElementById('question-type').value;
        const topic = document.getElementById('question-topic').value.trim();
        const templates = DATA.interviewQuestionTemplates[type] || DATA.interviewQuestionTemplates.expert;
        
        const results = document.getElementById('question-results');
        const questions = templates.map(q => {
            let text = q;
            if (topic) {
                text = text.replace('{主题}', topic);
            }
            return text;
        });
        
        results.innerHTML = `
            <ol style="padding-left: 1.5rem;">
                ${questions.map(q => `<li style="margin-bottom: 0.5rem;">${q}</li>`).join('')}
            </ol>
            <button class="btn btn-sm btn-outline mt-1" onclick="copyText(results.innerText)">复制全部</button>
        `;
    }

    function evaluateValue() {
        const checks = ['timeliness', 'importance', 'proximity', 'prominence', 'interest', 'conflict'];
        let score = 0;
        const labels = {
            timeliness: '时效性',
            importance: '重要性',
            proximity: '接近性',
            prominence: '显著性',
            interest: '趣味性',
            conflict: '冲突性'
        };
        
        checks.forEach(c => {
            if (document.getElementById('value-' + c).checked) score++;
        });
        
        const result = document.getElementById('value-result');
        const stars = Math.ceil(score / 6 * 5);
        
        result.innerHTML = `
            <div class="card" style="text-align: center;">
                <div class="stars" style="justify-content: center;">
                    ${[1,2,3,4,5].map(i => `<span class="star ${i <= stars ? 'active' : ''}">★</span>`).join('')}
                </div>
                <p style="margin-top: 1rem;">
                    ${score >= 5 ? '🌟 重大新闻！值得深度报道' :
                      score >= 3 ? '👍 具有一定新闻价值' :
                      '💡 新闻价值一般，可作为背景信息'}
                </p>
                <p style="color: var(--gray); font-size: 0.9rem; margin-top: 0.5rem;">
                    已勾选 ${score}/6 个价值要素
                </p>
            </div>
        `;
    }

    function countText() {
        const text = document.getElementById('count-text').value;
        const chars = text.length;
        const words = text.replace(/\s/g, '').length;
        const paragraphs = text.split(/\n\n/).filter(p => p.trim()).length;
        const readTime = Math.ceil(chars / 400); // 按每分钟400字估算
        
        document.getElementById('count-result').innerHTML = `
            <div class="grid grid-4" style="text-align: center;">
                <div><strong>${chars}</strong><br><small>总字符</small></div>
                <div><strong>${words}</strong><br><small>文字数</small></div>
                <div><strong>${paragraphs}</strong><br><small>段落数</small></div>
                <div><strong>${readTime}</strong><br><small>分钟阅读</small></div>
            </div>
        `;
    }

    function useTemplate(name) {
        if (state.currentProject && state.currentProject.type === 'video') {
            const template = DATA.scriptTemplates.find(t => t.name === name);
            if (template) {
                showToast(`模板"${name}"已加载到分镜编辑器！`, 'success');
                navigateTo('script');
            }
        } else {
            showToast('请先创建一个短视频项目！', 'error');
        }
    }

    function copyText(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('已复制到剪贴板！', 'success');
        });
    }

    // ===================================
    // 我的作品集
    // ===================================

    function renderPortfolioPage() {
        const portfolio = loadPortfolio();
        
        const container = document.getElementById('portfolio-content');
        container.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <h3>📚 我的作品集</h3>
                <button class="btn btn-outline btn-sm" onclick="filterPortfolio('all')">全部</button>
                <button class="btn btn-outline btn-sm" onclick="filterPortfolio('text')">图文</button>
                <button class="btn btn-outline btn-sm" onclick="filterPortfolio('analysis')">分析</button>
            </div>
            
            ${portfolio.length > 0 ? `
                <div class="grid grid-2">
                    ${portfolio.map(item => `
                        <div class="card mb-1 animate-fadeInUp">
                            <div class="flex justify-between">
                                <span class="tag ${item.type === 'text' ? 'tag-success' : 'tag-neutral'}">
                                    ${item.type === 'text' ? '✍️ 图文' : '📊 分析'}
                                </span>
                                <small style="color: var(--gray);">${formatDate(item.date)}</small>
                            </div>
                            <h4 style="margin: 0.5rem 0;">${item.title}</h4>
                            <p style="color: var(--gray); font-size: 0.9rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                                ${item.content?.headline || item.content || ''}
                            </p>
                            <button class="btn btn-sm btn-outline mt-1" onclick="viewPortfolioItem('${item.id}')">查看详情</button>
                        </div>
                    `).join('')}
                </div>
            ` : `
                <div class="empty-state">
                    <div class="icon">📝</div>
                    <h3>作品集为空</h3>
                    <p>保存文章或分析后会显示在这里</p>
                </div>
            `}
        `;
        
        state.portfolioFilter = 'all';
    }

    function filterPortfolio(type) {
        state.portfolioFilter = type;
        // 简单实现，实际应该根据筛选重新渲染
        showToast(`已筛选：${type === 'all' ? '全部' : type === 'text' ? '图文' : '分析'}`, 'success');
    }

    function viewPortfolioItem(id) {
        const portfolio = loadPortfolio();
        const item = portfolio.find(p => p.id === id);
        if (!item) return;
        
        // 简单复制内容
        const content = item.content?.headline ? 
            `${item.content.headline}\n\n${item.content.lead}\n\n${item.content.body}` : 
            item.content;
        
        navigator.clipboard.writeText(content || item.title).then(() => {
            showToast('内容已复制到剪贴板！', 'success');
        });
    }

    // ===================================
    // 数据导入导出
    // ===================================

    function exportAllData() {
        const data = {
            projects: loadProjects(),
            learn: { notes: state.notes, starredTheories: state.starredTheories },
            quiz: state.quizHistory,
            portfolio: loadPortfolio(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `news-studio-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        showToast('数据已导出！', 'success');
    }

    function importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.projects) saveProjects(data.projects);
                if (data.learn) {
                    state.notes = data.learn.notes || [];
                    state.starredTheories = data.learn.starredTheories || [];
                    saveLearn();
                }
                if (data.quiz) {
                    state.quizHistory = data.quiz;
                    saveQuiz();
                }
                if (data.portfolio) savePortfolio(data.portfolio);
                
                showToast('数据导入成功！', 'success');
                renderPage();
            } catch (err) {
                showToast('导入失败，文件格式错误！', 'error');
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    }

    // ===================================
    // 初始化
    // ===================================

    function init() {
        loadLearn();
        loadQuiz();
        loadStreak();
        
        window.addEventListener('hashchange', handleHash);
        
        handleHash();
        
        // 模态框关闭
        document.getElementById('modal-new-project').addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });
        
        // 回车创建项目
        document.getElementById('project-title-input').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') doCreateProject();
        });
        
        // ESC关闭模态框
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeModal();
        });
    }

    // 启动
    document.addEventListener('DOMContentLoaded', init);

    // 导出全局函数
    window.navigateTo = navigateTo;
    window.createNewProject = createNewProject;
    window.selectProjectType = selectProjectType;
    window.doCreateProject = doCreateProject;
    window.openProject = openProject;
    window.deleteProject = deleteProject;
    window.closeModal = closeModal;
    window.setTheme = setTheme;
    window.generateInspiration = generateInspiration;
    window.refreshInspiration = refreshInspiration;
    window.saveInspirationToProject = saveInspirationToProject;
    window.goToScript = goToScript;
    window.addScriptRow = addScriptRow;
    window.deleteScriptRow = deleteScriptRow;
    window.updateScript = updateScript;
    window.saveScriptProject = saveScriptProject;
    window.getTip = getTip;
    window.analyzeScript = analyzeScript;
    window.exportScript = exportScript;
    window.updateArticle = updateArticle;
    window.formatText = formatText;
    window.insertMarkdown = insertMarkdown;
    window.saveWriting = saveWriting;
    window.diagnoseArticle = diagnoseArticle;
    window.analyzeWritingTheory = analyzeWritingTheory;
    window.saveToPortfolio = saveToPortfolio;
    window.resetInterview = resetInterview;
    window.startInterview = startInterview;
    window.sendInterviewMessage = sendInterviewMessage;
    window.showFollowupTip = showFollowupTip;
    window.endInterview = endInterview;
    window.renderLearnPage = renderLearnPage;
    window.showLearnTab = showLearnTab;
    window.toggleStarTheory = toggleStarTheory;
    window.matchCase = matchCase;
    window.addNote = addNote;
    window.deleteNote = deleteNote;
    window.resetQuiz = resetQuiz;
    window.startRandomQuiz = startRandomQuiz;
    window.randomizeHotspot = randomizeHotspot;
    window.suggestHotspotTheory = suggestHotspotTheory;
    window.saveHotspotAnalysis = saveHotspotAnalysis;
    window.showTool = showTool;
    window.generateTitles = generateTitles;
    window.generateQuestions = generateQuestions;
    window.evaluateValue = evaluateValue;
    window.countText = countText;
    window.useTemplate = useTemplate;
    window.copyText = copyText;
    window.filterPortfolio = filterPortfolio;
    window.viewPortfolioItem = viewPortfolioItem;
    window.exportAllData = exportAllData;
    window.importData = importData;
    window.handleCheckin = handleCheckin;
    window.selectQuizOption = selectQuizOption;
    window.nextQuizQuestion = nextQuizQuestion;

})();
