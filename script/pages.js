document.addEventListener('DOMContentLoaded', () => {
    const USERS_KEY = 'food_dash_users_v1';
    const SESSION_KEY = 'food_dash_session_v1';
    const BLOG_KEY = 'food_dash_blog_posts_v2';
    const BMI_KEY = 'food_dash_bmi_history_v1';

    const DEFAULT_ADMIN = {
        fullname: 'Chủ trang web (Admin)',
        username: 'admin',
        email: 'admin@fooddash.local',
        phone: '0798365565',
        dob: '2001-11-05',
        passwordHash: simpleHash('admin123'),
        role: 'admin'
    };

    const DEFAULT_POSTS = [
        {
            id: 1,
            title: '5 mẹo nấu nước dùng phở trong và ngọt thanh',
            date: '20/12/2026',
            topic: 'Đồ Ăn',
            tag: 'Công thức',
            excerpt: 'Nướng gừng và hành tím trước khi hầm xương, hớt bọt đều tay và không đậy kín nắp giúp nước phở thơm dịu mà vẫn trong veo.'
        },
        {
            id: 2,
            title: 'Ký sự ăn vặt chiều mưa Sài Gòn',
            date: '16/12/2026',
            topic: 'Đồ Ăn',
            tag: 'Review',
            excerpt: 'Từ bánh tráng nướng giòn rụm đến ly trà đào cam sả mát lạnh, những món nhỏ bé nhưng làm ấm cả buổi chiều.'
        },
        {
            id: 3,
            title: 'Cách ướp sườn cơm tấm mềm và đậm vị',
            date: '12/12/2026',
            topic: 'Đồ Ăn',
            tag: 'Công thức',
            excerpt: 'Dùng một ít nước cam hoặc sữa đặc cùng sả băm giúp thịt sườn khi nướng giữ được độ mềm ẩm và lên màu vàng đẹp.'
        },
        {
            id: 4,
            title: 'Gợi ý 3 món sáng nhanh gọn dưới 500 kcal',
            date: '15/12/2026',
            topic: 'Sức Khỏe',
            tag: 'Dinh dưỡng',
            excerpt: 'Bánh mì ốp la rau xanh, yến mạch chuối và bún gà xé là những lựa chọn vừa đủ năng lượng vừa dễ chuẩn bị.'
        },
        {
            id: 5,
            title: 'Uống bao nhiêu nước mỗi ngày là đủ?',
            date: '10/12/2026',
            topic: 'Sức Khỏe',
            tag: 'Dinh dưỡng',
            excerpt: 'Bạn có thể ước lượng khoảng 30–35 ml nước cho mỗi kg cân nặng và tăng thêm nếu vận động nhiều hoặc thời tiết nóng.'
        },
        {
            id: 6,
            title: 'Mẹo cân bằng đĩa ăn theo quy tắc 1/2 – 1/4 – 1/4',
            date: '05/12/2026',
            topic: 'Sức Khỏe',
            tag: 'Dinh dưỡng',
            excerpt: 'Dành 1/2 đĩa cho rau củ, 1/4 cho tinh bột và 1/4 cho đạm giúp kiểm soát năng lượng dễ dàng mà không cần cân đo quá kỹ.'
        }
    ];

    function simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = (hash << 5) - hash + str.charCodeAt(i);
            hash |= 0;
        }
        return String(hash);
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function getUsers() {
        let users = [];
        try {
            users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        } catch {
            users = [];
        }
        if (!users.some(u => u.role === 'admin')) {
            users.unshift(DEFAULT_ADMIN);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
        return users;
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        } catch {
            return null;
        }
    }

    function isAdmin() {
        const session = getSession();
        return Boolean(session && session.role === 'admin');
    }

    function classifyBMI(bmi) {
        if (bmi < 18.5) return 'Thiếu cân';
        if (bmi < 25) return 'Bình thường';
        if (bmi < 30) return 'Thừa cân';
        return 'Béo phì';
    }

    // --- CHUYỂN TAB ĐĂNG KÝ / ĐĂNG NHẬP ---
    const tabButtons = document.querySelectorAll('.auth-tabs .tab-btn');
    const authPanels = document.querySelectorAll('.auth-panel');
    function activateAuthTab(tabId) {
        tabButtons.forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
        authPanels.forEach(panel => panel.classList.toggle('hidden', panel.id !== tabId));
    }
    if (tabButtons.length && authPanels.length) {
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => activateAuthTab(btn.dataset.tab));
        });
        if (window.location.hash === '#login') {
            activateAuthTab('login-panel');
        }
    }

    // --- ĐĂNG KÝ ---
    const registerForm = document.getElementById('register-form');
    const registerFeedback = document.getElementById('register-feedback');

    if (registerForm && registerFeedback) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const fullname = document.getElementById('reg-fullname').value.trim();
            const username = document.getElementById('reg-username').value.trim();
            const phone = document.getElementById('reg-phone').value.trim();
            const dob = document.getElementById('reg-dob').value;
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirm = document.getElementById('reg-confirm').value;
            const agreed = document.getElementById('reg-terms').checked;

            const errors = [];
            if (!fullname || !/^[\p{L}\s.'-]{2,60}$/u.test(fullname)) {
                errors.push('Họ và tên phải là chuỗi hợp lệ (từ 2 ký tự, không bỏ trống).');
            }
            if (!username || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
                errors.push('Tên đăng nhập gồm 3-20 ký tự chữ, số hoặc dấu gạch dưới.');
            }
            if (!/^(0|\+84)[0-9]{9,10}$/.test(phone)) {
                errors.push('Số điện thoại phải đúng định dạng số (VD: 0912345678).');
            }
            if (!dob) {
                errors.push('Vui lòng chọn ngày sinh.');
            } else {
                const dobDate = new Date(dob);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (Number.isNaN(dobDate.getTime()) || dobDate >= today) {
                    errors.push('Ngày sinh phải nhỏ hơn ngày hiện tại.');
                }
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
                errors.push('Email không đúng định dạng (VD: example@gmail.com).');
            }
            if (password.length < 6) {
                errors.push('Mật khẩu phải có ít nhất 6 ký tự.');
            }
            if (password !== confirm) {
                errors.push('Mật khẩu nhập lại không khớp.');
            }
            if (!agreed) {
                errors.push('Bạn cần đồng ý với điều khoản sử dụng.');
            }

            const users = getUsers();
            if (users.some(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase())) {
                errors.push('Tên đăng nhập hoặc email đã tồn tại.');
            }

            if (errors.length > 0) {
                registerFeedback.innerHTML = `<div class="feedback-error">${errors.map(err => `<div>• ${escapeHTML(err)}</div>`).join('')}</div>`;
                alert('Vui lòng kiểm tra lại thông tin đăng ký:\n' + errors.join('\n'));
                return;
            }

            users.push({
                fullname,
                username,
                phone,
                dob,
                email,
                passwordHash: simpleHash(password),
                role: 'user',
                createdAt: new Date().toISOString()
            });
            localStorage.setItem(USERS_KEY, JSON.stringify(users));

            registerFeedback.innerHTML = `<p class="feedback-success">Đăng ký thành công! Bạn có thể chuyển sang tab <strong>Đăng nhập</strong>.</p>`;
            alert(`Đăng ký thành công cho tài khoản "${username}"!`);
            registerForm.reset();
        });
    }

    // --- ĐĂNG NHẬP ---
    const loginForm = document.getElementById('login-form');
    const loginFeedback = document.getElementById('login-feedback');
    const authStatusBox = document.getElementById('auth-status-box');

    function renderAuthStatus() {
        if (!authStatusBox) return;
        const session = getSession();
        if (!session) {
            authStatusBox.innerHTML = `<p>Bạn chưa đăng nhập (chỉ có thể đọc Blog).</p>`;
            return;
        }
        const roleLabel = session.role === 'admin' ? 'Chủ trang web (Admin)' : 'Thành viên (Chỉ đọc Blog)';
        authStatusBox.innerHTML = `
            <p>Đang đăng nhập: <strong>${escapeHTML(session.fullname)}</strong> — <em>${roleLabel}</em></p>
            <button type="button" id="logout-btn" class="btn-submit">Đăng xuất</button>
        `;
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            localStorage.removeItem(SESSION_KEY);
            renderAuthStatus();
        });
    }

    if (loginForm && loginFeedback) {
        renderAuthStatus();
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const identifier = document.getElementById('login-identifier').value.trim().toLowerCase();
            const password = document.getElementById('login-password').value;
            const users = getUsers();

            const found = users.find(u =>
                (u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier) &&
                u.passwordHash === simpleHash(password)
            );

            if (!found) {
                loginFeedback.innerHTML = `<p class="feedback-error">Sai thông tin đăng nhập hoặc mật khẩu.</p>`;
                alert('Sai thông tin đăng nhập hoặc mật khẩu.');
                return;
            }

            localStorage.setItem(SESSION_KEY, JSON.stringify({
                username: found.username,
                fullname: found.fullname,
                role: found.role || 'user'
            }));

            loginFeedback.innerHTML = `<p class="feedback-success">Đăng nhập thành công! Đang chuyển sang <a href="blog.html">Blog</a>...</p>`;
            renderAuthStatus();
            setTimeout(() => {
                window.location.href = 'blog.html';
            }, 500);
        });
    }

    // --- TÍNH BMI ---
    const bmiForm = document.getElementById('bmi-form');
    const bmiResult = document.getElementById('bmi-result');
    const bmiHistory = document.getElementById('bmi-history');

    function getBmiHistory() {
        try {
            return JSON.parse(localStorage.getItem(BMI_KEY) || '[]');
        } catch {
            return [];
        }
    }

    function renderBmiHistory() {
        if (!bmiHistory) return;
        const list = getBmiHistory();
        if (!list.length) {
            bmiHistory.innerHTML = '';
            return;
        }
        bmiHistory.innerHTML = `
            <section class="content-card">
                <h2>Lịch sử tính gần đây</h2>
                ${list.slice(0, 5).map(item => `
                    <p class="entry-meta">
                        ${escapeHTML(item.date)} · ${item.height} cm / ${item.weight} kg · <strong>BMI ${item.bmi}</strong> (${escapeHTML(item.status)})
                    </p>
                `).join('')}
            </section>
        `;
    }

    if (bmiForm && bmiResult) {
        renderBmiHistory();
        bmiForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const height = parseFloat(document.getElementById('bmi-height').value);
            const weight = parseFloat(document.getElementById('bmi-weight').value);

            if (!height || !weight || height < 80 || height > 250 || weight < 20 || weight > 300) {
                bmiResult.innerHTML = `<p class="feedback-error">Vui lòng nhập chiều cao (80–250 cm) và cân nặng (20–300 kg) hợp lệ.</p>`;
                return;
            }

            const meters = height / 100;
            const bmi = Number((weight / (meters * meters)).toFixed(1));
            const status = classifyBMI(bmi);

            const history = getBmiHistory();
            history.unshift({
                height,
                weight,
                bmi,
                status,
                date: new Date().toLocaleDateString('vi-VN')
            });
            localStorage.setItem(BMI_KEY, JSON.stringify(history));

            bmiResult.innerHTML = `
                <div class="feedback-success">
                    <strong>BMI của bạn: ${bmi}</strong> — Phân loại: <strong>${escapeHTML(status)}</strong>.
                    Bạn có thể sang trang <a href="diet.html">Tư vấn ăn</a> để xem gợi ý khẩu phần.
                </div>
            `;
            renderBmiHistory();
        });
    }

    // --- TƯ VẤN CHẾ ĐỘ ĂN UỐNG ---
    const dietForm = document.getElementById('diet-form');
    const dietResult = document.getElementById('diet-result');

    if (dietForm && dietResult) {
        const lastBmi = getBmiHistory()[0];
        if (lastBmi) {
            document.getElementById('diet-height').value = lastBmi.height;
            document.getElementById('diet-weight').value = lastBmi.weight;
        }

        dietForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const height = parseFloat(document.getElementById('diet-height').value);
            const weight = parseFloat(document.getElementById('diet-weight').value);
            const activity = parseFloat(document.getElementById('diet-activity').value);
            const goal = document.getElementById('diet-goal').value;

            if (!height || !weight || height < 80 || height > 250 || weight < 20 || weight > 300) {
                dietResult.innerHTML = `<p class="feedback-error">Vui lòng nhập chiều cao và cân nặng hợp lệ.</p>`;
                return;
            }

            const bmi = weight / Math.pow(height / 100, 2);
            const status = classifyBMI(bmi);
            let calories = Math.round(weight * 24 * activity);
            let tips = [];

            if (goal === 'lose') {
                calories = Math.max(1200, calories - 350);
                tips = [
                    'Ưu tiên rau xanh, canh thanh đạm và đạm nạc (ức gà, cá, đậu hũ) ở mỗi bữa.',
                    'Giảm đồ chiên ngập dầu, nước ngọt và ăn vặt muộn sau 20h.',
                    'Chia thành 3 bữa chính + 1 bữa phụ nhẹ (trái cây ít ngọt, sữa chua không đường).'
                ];
            } else if (goal === 'gain') {
                calories += 350;
                tips = [
                    'Tăng tinh bột tốt (cơm, khoai, bún/phở) kết hợp trứng, thịt, cá, các loại hạt.',
                    'Uống thêm 1–2 ly sữa hoặc sinh tố sau bữa ăn chính.',
                    'Duy trì tập luyện sức bền nhẹ để ưu tiên tăng cơ thay vì tích mỡ.'
                ];
            } else {
                tips = [
                    'Giữ đĩa ăn cân đối: ~1/2 rau củ, ~1/4 tinh bột, ~1/4 đạm.',
                    'Uống đủ nước (khoảng 30–35 ml/kg cân nặng/ngày).',
                    'Đối chiếu calo thực tế với nhật ký ở Trang chủ để điều chỉnh theo tuần.'
                ];
            }

            dietResult.innerHTML = `
                <div class="feedback-success">
                    <div><strong>BMI ước tính: ${bmi.toFixed(1)} (${escapeHTML(status)})</strong> · Mức năng lượng tham khảo: <strong>~${calories} kcal/ngày</strong></div>
                    <ul class="advice-list">
                        ${tips.map(t => `<li>${escapeHTML(t)}</li>`).join('')}
                    </ul>
                </div>
            `;
        });
    }

    // --- BLOG (SUB MENU & LỌC THEO TOPIC) ---
    const blogList = document.getElementById('blog-list');
    const blogSearch = document.getElementById('blog-search');
    const blogEditor = document.getElementById('admin-blog-editor');
    const blogBanner = document.getElementById('blog-role-banner');
    const blogForm = document.getElementById('blog-post-form');
    const blogFeedback = document.getElementById('blog-feedback');
    const topicTabs = document.querySelectorAll('[data-topic-filter]');
    const submenuLinks = document.querySelectorAll('nav ul.submenu a[data-blog-topic]');

    const TOPIC_MAP = {
        'do-an': 'Đồ Ăn',
        'suc-khoe': 'Sức Khỏe'
    };

    function getPosts() {
        const raw = localStorage.getItem(BLOG_KEY);
        if (!raw) {
            localStorage.setItem(BLOG_KEY, JSON.stringify(DEFAULT_POSTS));
            return DEFAULT_POSTS;
        }
        try {
            return JSON.parse(raw);
        } catch {
            return DEFAULT_POSTS;
        }
    }

    if (blogList) {
        const adminMode = isAdmin();
        const urlTopicSlug = new URLSearchParams(window.location.search).get('topic');
        let currentTopic = TOPIC_MAP[urlTopicSlug] || 'Tất cả';

        if (blogBanner) {
            if (adminMode) {
                blogBanner.innerHTML = `<p>Chế độ <strong>Chủ trang web</strong>: Bạn có quyền viết và xóa bài blog.</p>`;
                blogEditor?.classList.remove('hidden');
            } else {
                blogBanner.innerHTML = `<p>Chế độ đọc: Chỉ chủ trang web mới được viết bài. <a href="register.html#login">Đăng nhập admin</a></p>`;
                blogEditor?.classList.add('hidden');
            }
        }

        const syncTopicUI = () => {
            topicTabs.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.topicFilter === currentTopic);
            });
            submenuLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.blogTopic === currentTopic);
            });
        };

        const renderPosts = (query = '') => {
            const q = query.toLowerCase().trim();
            const posts = getPosts();
            const filtered = posts.filter(p => {
                const matchTopic = currentTopic === 'Tất cả' || p.topic === currentTopic;
                const matchQuery =
                    p.title.toLowerCase().includes(q) ||
                    p.excerpt.toLowerCase().includes(q) ||
                    p.tag.toLowerCase().includes(q) ||
                    (p.topic || '').toLowerCase().includes(q);
                return matchTopic && matchQuery;
            });

            if (filtered.length === 0) {
                blogList.innerHTML = `<p class="empty-msg">Không tìm thấy bài viết phù hợp...</p>`;
                return;
            }

            blogList.innerHTML = filtered.map(p => `
                <section class="journal-entry">
                    <div class="entry-header">
                        <h3 class="entry-title">${escapeHTML(p.title)}</h3>
                        <span class="entry-meta">${escapeHTML(p.date)}</span>
                    </div>
                    <div class="entry-tags">
                        <span class="tag-pill">${escapeHTML(p.topic || 'Đồ Ăn')}</span>
                        <span class="tag-pill">${escapeHTML(p.tag)}</span>
                    </div>
                    <p class="entry-notes">${escapeHTML(p.excerpt)}</p>
                    ${adminMode ? `<div class="entry-actions"><button class="btn-delete btn-delete-blog" data-id="${p.id}">[xóa bài]</button></div>` : ''}
                </section>
            `).join('');
        };

        syncTopicUI();
        renderPosts();

        topicTabs.forEach(btn => {
            btn.addEventListener('click', () => {
                currentTopic = btn.dataset.topicFilter;
                syncTopicUI();
                renderPosts(blogSearch ? blogSearch.value : '');
            });
        });

        submenuLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                currentTopic = link.dataset.blogTopic;
                syncTopicUI();
                renderPosts(blogSearch ? blogSearch.value : '');
                const slug = currentTopic === 'Đồ Ăn' ? 'do-an' : 'suc-khoe';
                history.replaceState(null, '', `blog.html?topic=${slug}`);
            });
        });

        blogSearch?.addEventListener('input', (e) => renderPosts(e.target.value));

        blogForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isAdmin()) return;

            const title = document.getElementById('blog-title').value.trim();
            const topic = document.getElementById('blog-topic')?.value || 'Đồ Ăn';
            const tag = document.getElementById('blog-tag').value;
            const excerpt = document.getElementById('blog-excerpt').value.trim();
            if (!title || !excerpt) return;

            const posts = getPosts();
            const now = new Date();
            const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
            posts.unshift({ id: Date.now(), title, topic, tag, date: dateStr, excerpt });
            localStorage.setItem(BLOG_KEY, JSON.stringify(posts));

            blogForm.reset();
            if (blogFeedback) blogFeedback.innerHTML = `<p class="feedback-success">Đã đăng bài blog mới.</p>`;
            renderPosts(blogSearch ? blogSearch.value : '');
        });

        blogList.addEventListener('click', (e) => {
            if (!e.target.classList.contains('btn-delete-blog') || !isAdmin()) return;
            const id = Number(e.target.dataset.id);
            if (!confirm('Xóa bài blog này?')) return;
            const updated = getPosts().filter(p => p.id !== id);
            localStorage.setItem(BLOG_KEY, JSON.stringify(updated));
            renderPosts(blogSearch ? blogSearch.value : '');
        });
    }

    // --- LIÊN HỆ ---
    const contactForm = document.getElementById('contact-form');
    const contactFeedback = document.getElementById('contact-feedback');

    if (contactForm && contactFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const message = document.getElementById('contact-message').value.trim();

            if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !message) {
                contactFeedback.innerHTML = `<p class="feedback-error">Vui lòng nhập tên, email hợp lệ và nội dung liên hệ.</p>`;
                return;
            }

            contactFeedback.innerHTML = `<p class="feedback-success">Cảm ơn <strong>${escapeHTML(name)}</strong>! Lời nhắn của bạn đã được ghi nhận.</p>`;
            contactForm.reset();
        });
    }
});
