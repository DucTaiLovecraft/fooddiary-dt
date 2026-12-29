document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'food_journal_entries_v1';

    const sampleEntries = [
        {
            id: 1700000001,
            name: 'Phở Bò Tái Nạm',
            meal: 'Sáng',
            date: new Date().toISOString().split('T')[0],
            rating: 5,
            calories: 480,
            image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80',
            notes: 'Nước dùng ngọt thanh vị xương hầm, thêm chút quẩy giòn và chanh ớt rất tròn vị cho buổi sáng mát trời.'
        },
        {
            id: 1700000002,
            name: 'Cơm Tấm Sườn Bì Chả',
            meal: 'Trưa',
            date: new Date().toISOString().split('T')[0],
            rating: 4,
            calories: 650,
            image: '',
            notes: 'Sườn nướng mật ong mềm, nước mắm kẹo vừa ăn, ăn kèm dưa chua đỡ ngấy.'
        }
    ];

    let entries = loadEntries();
    let currentFilter = 'Tất cả';
    let searchQuery = '';

    const foodForm = document.getElementById('food-form');
    const foodDateInput = document.getElementById('food-date');
    const foodList = document.getElementById('food-list');
    const countAllEl = document.getElementById('count-all');
    const currentViewLabel = document.getElementById('current-view-label');
    const searchInput = document.getElementById('search-input');
    const navFilters = document.querySelectorAll('.nav-filter');
    const toggleFormLink = document.getElementById('toggle-form-link');
    const formBox = document.getElementById('add-entry');
    const exportBtn = document.getElementById('export-excel-btn');

    if (foodDateInput) {
        foodDateInput.value = new Date().toISOString().split('T')[0];
    }

    renderEntries();

    if (toggleFormLink && formBox) {
        toggleFormLink.addEventListener('click', (e) => {
            e.preventDefault();
            formBox.classList.remove('hidden');
            document.getElementById('food-name')?.focus();
        });
    }

    if (foodForm) {
        foodForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('food-name').value.trim();
            const meal = document.getElementById('meal-type').value;
            const date = foodDateInput.value;
            const rating = parseInt(document.getElementById('food-rating').value, 10);
            const caloriesInput = document.getElementById('food-calories').value;
            const image = document.getElementById('food-image').value.trim();
            const notes = document.getElementById('food-notes').value.trim();

            if (!name) return;

            entries.unshift({
                id: Date.now(),
                name,
                meal,
                date,
                rating,
                calories: caloriesInput ? parseInt(caloriesInput, 10) : null,
                image,
                notes
            });
            saveEntries();
            renderEntries();

            foodForm.reset();
            if (foodDateInput) {
                foodDateInput.value = new Date().toISOString().split('T')[0];
            }
            const ratingSelect = document.getElementById('food-rating');
            if (ratingSelect) ratingSelect.value = '4';
        });
    }

    navFilters.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navFilters.forEach((item) => item.classList.remove('active'));
            link.classList.add('active');

            currentFilter = link.dataset.filter;
            if (currentViewLabel) {
                currentViewLabel.textContent = currentFilter;
            }
            renderEntries();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderEntries();
        });

    }

    if (foodList) {
        foodList.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-delete')) {
                const id = Number(e.target.dataset.id);
                if (confirm('Xóa ghi chép món ăn này?')) {
                    entries = entries.filter((item) => item.id !== id);
                    saveEntries();
                    renderEntries();
                }
            }
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            exportEntriesToExcel(getFilteredEntries());
        });
    }

    function getFilteredEntries() {
        return entries.filter((item) => {
            const matchMeal = currentFilter === 'Tất cả' || item.meal === currentFilter;
            const matchSearch =
                item.name.toLowerCase().includes(searchQuery) ||
                (item.notes && item.notes.toLowerCase().includes(searchQuery));
            return matchMeal && matchSearch;
        });
    }

    function sanitizeExcelCell(value) {
        let text = value == null ? '' : String(value);
        if (/^[=+\-@\t\r]/.test(text)) {
            text = `'${text}`;
        }
        return `"${text.replace(/"/g, '""')}"`;
    }

    function exportEntriesToExcel(list) {
        if (!list.length) {
            alert('Không có ghi chép nào để xuất Excel.');
            return;
        }

        const headers = ['Ngày', 'Bữa', 'Tên món', 'Đánh giá (1-5)', 'Calo (kcal)', 'Ghi chú'];
        const rows = list.map((item) => [
            formatDateVN(item.date),
            item.meal,
            item.name,
            item.rating,
            item.calories ?? '',
            item.notes || ''
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map(sanitizeExcelCell).join(','))
            .join('\r\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const today = new Date().toISOString().split('T')[0];

        link.href = url;
        link.download = `nhat-ky-mon-an-${today}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    function loadEntries() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleEntries));
            return sampleEntries;
        }
        try {
            return JSON.parse(raw);
        } catch {
            return [];
        }
    }

    function saveEntries() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    function formatDateVN(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function renderEntries() {
        if (countAllEl) {
            countAllEl.textContent = entries.length;
        }
        if (currentViewLabel) {
            currentViewLabel.textContent = currentFilter;
        }

        const filtered = getFilteredEntries();
        if (!foodList) return;

        if (filtered.length === 0) {
            foodList.innerHTML = `<p class="empty-msg">Chưa có ghi chép món ăn nào trong mục này...</p>`;
            return;
        }

        foodList.innerHTML = filtered.map((item) => {
            const stars = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);
            const caloriesTag = item.calories ? `<span class="tag-pill">${item.calories} kcal</span>` : '';
            const imageHTML = item.image
                ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" class="entry-image" onerror="this.style.display='none'">`
                : '';
            const notesHTML = item.notes
                ? `<p class="entry-notes">${escapeHTML(item.notes)}</p>`
                : '';

            return `
                <section class="journal-entry">
                    <div class="entry-header">
                        <h3 class="entry-title">${escapeHTML(item.name)}</h3>
                        <span class="entry-meta">${formatDateVN(item.date)}</span>
                    </div>
                    <div class="entry-tags">
                        <span class="tag-pill">${escapeHTML(item.meal)}</span>
                        ${caloriesTag}
                        <span>Đánh giá: ${stars}</span>
                    </div>
                    ${imageHTML}
                    ${notesHTML}
                    <div class="entry-actions">
                        <button class="btn-delete" data-id="${item.id}">[xóa bài]</button>
                    </div>
                </section>
            `;
        }).join('');
    }
});
