// البيانات
let movies = JSON.parse(localStorage.getItem('mtvMovies')) || [];
let series = JSON.parse(localStorage.getItem('mtvSeries')) || [];

// حفظ البيانات
function saveData() {
    localStorage.setItem('mtvMovies', JSON.stringify(movies));
    localStorage.setItem('mtvSeries', JSON.stringify(series));
    updateStats();
}

// تحديث الإحصائيات
function updateStats() {
    document.getElementById('moviesCount').textContent = movies.length;
    document.getElementById('seriesCount').textContent = series.length;
}

// تحميل المحتوى
document.addEventListener('DOMContentLoaded', function() {
    displayTrending();
    displayMovies();
    displaySeries();
    setupEventListeners();
    updateStats();
});

// عرض الرائج
function displayTrending() {
    const allItems = [...movies, ...series].sort((a, b) => b.rating - a.rating).slice(0, 10);
    document.getElementById('trendingGrid').innerHTML = allItems.map(item => createCard(item)).join('');
}

// عرض الأفلام
function displayMovies() {
    const grid = document.getElementById('moviesGrid');
    grid.innerHTML = movies.map(item => createCard(item)).join('');
}

// عرض المسلسلات
function displaySeries() {
    const grid = document.getElementById('seriesGrid');
    grid.innerHTML = series.map(item => createCard(item)).join('');
}

// إنشاء بطاقة
function createCard(item) {
    return `
        <div class="movie-card" onclick="openDetail('${item.type}', ${item.id})">
            <img src="${item.image}" alt="${item.title}" class="movie-poster" 
                 onerror="this.src='https://via.placeholder.com/180x270/1a1a1a/666?text=${item.title}'">
            <div class="movie-info">
                <div class="movie-title">${item.title}</div>
                <div class="movie-meta">
                    <span>${item.year}</span>
                    <span class="movie-rating"><i class="fas fa-star"></i> ${item.rating}</span>
                </div>
            </div>
        </div>
    `;
}

// فتح تفاصيل
function openDetail(type, id) {
    const items = type === 'movie' ? movies : series;
    const item = items.find(i => i.id == id);
    
    if (item) {
        document.getElementById('detailContent').innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="detail-poster" 
                 onerror="this.src='https://via.placeholder.com/300x450/1a1a1a/666?text=${item.title}'">
            <div class="detail-info">
                <h1>${item.title}</h1>
                <div class="detail-meta">
                    <span>${item.year}</span>
                    <span>${item.genre}</span>
                    <span class="rating"><i class="fas fa-star"></i> ${item.rating}</span>
                    ${item.type === 'series' ? '<span>مسلسل</span>' : '<span>فيلم</span>'}
                </div>
                <p>${item.description}</p>
                ${item.watchUrl ? `
                    <div class="detail-actions">
                        <a href="${item.watchUrl}" target="_blank" class="btn-watch">
                            <i class="fas fa-play"></i> مشاهدة الآن
                        </a>
                    </div>
                ` : ''}
            </div>
        `;
        document.getElementById('detailModal').style.display = 'block';
    }
}

// رفع محتوى جديد
document.getElementById('uploadForm').onsubmit = function(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
        id: Date.now(),
        title: formData.get('title'),
        year: formData.get('year'),
        rating: parseFloat(formData.get('rating')),
        genre: formData.get('genre'),
        image: formData.get('image'),
        description: formData.get('description'),
        watchUrl: formData.get('watchUrl'),
        type: formData.get('type'),
        views: 0,
        dateAdded: new Date().toLocaleDateString('ar')
    };

    if (newItem.type === 'movie') {
        movies.unshift(newItem);
        displayMovies();
    } else {
        series.unshift(newItem);
        displaySeries();
    }

    saveData();
    closeUploadModal();
    alert('✅ تم رفع المحتوى بنجاح!');
    e.target.reset();
};

// مستمعي الأحداث
function setupEventListeners() {
    // إغلاق المودالات
    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    };

    // فلترة الأفلام
    document.getElementById('movieFilter').onchange = function() {
        // يمكن إضافة فلترة متقدمة هنا
        displayMovies();
    };
}

// مودال الرفع
function toggleUploadModal() {
    document.getElementById('uploadModal').style.display = 'block';
}

function closeUploadModal() {
    document.getElementById('uploadModal').style.display = 'none';
}

function closeDetailModal() {
    document.getElementById('detailModal').style.display = 'none';
}

// لوحة الإدارة
function toggleAdmin() {
    const panel = document.getElementById('adminPanel');
    panel.classList.toggle('active');
    if (panel.classList.contains('active')) {
        loadAdminContent();
    }
}

function loadAdminContent() {
    const allItems = [...movies.map(m => ({...m, type: 'فيلم'})), 
                     ...series.map(s => ({...s, type: 'مسلسل'}))];
    
    document.getElementById('adminContentList').innerHTML = allItems.map(item => `
        <div class="content-item">
            <div>
                <strong>${item.title}</strong> 
                <span style="color: #aaa; font-size: 12px;">(${item.year})</span>
            </div>
            <div>
                <button onclick="deleteItem('${item.type === 'فيلم' ? 'movie' : 'series'}', ${item.id})" 
                        style="background: #e50914; border: none; color: white; padding: 5px 10px; border-radius: 4px; margin-left: 5px; cursor: pointer;">
                    حذف
                </button>
            </div>
        </div>
    `).join('');
}

function deleteItem(type, id) {
    if (confirm('هل أنت متأكد من الحذف؟')) {
        if (type === 'movie') {
            movies = movies.filter(item => item.id != id);
            displayMovies();
        } else {
            series = series.filter(item => item.id != id);
            displaySeries();
        }
        saveData();
        loadAdminContent();
    }
}

// تصدير/استيراد البيانات
function exportData() {
    const data = { movies, series };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mtv-backup.json';
    a.click();
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                if (data.movies) movies = data.movies;
                if (data.series) series = data.series;
                saveData();
                displayMovies();
                displaySeries();
                loadAdminContent();
                alert('✅ تم استيراد البيانات بنجاح!');
            } catch (err) {
                alert('❌ خطأ في ملف البيانات');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function clearAllData() {
    if (confirm('⚠️ هل تريد حذف كل المحتوى نهائياً؟')) {
        movies = [];
        series = [];
        saveData();
        displayMovies();
        displaySeries();
        loadAdminContent();
        alert('🗑️ تم حذف كل المحتوى');
    }
}

// البحث العام
function globalSearch() {
    const query = document.getElementById('globalSearch').value.toLowerCase();
    const allItems = [...movies, ...series];
    const results = allItems.filter(item => 
        item.title.toLowerCase().includes(query) || 
        item.genre.toLowerCase().includes(query)
    );
    
    if (results.length > 0) {
        alert(`تم العثور على ${results.length} نتيجة`);
        console.log(results);
    } else {
        alert('لا توجد نتائج');
    }
}
