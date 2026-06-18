const STORAGE_KEY = 'equipmentLoans';
const USER_KEY = 'userProfile';
const MENU_KEY = 'menuSettings';
const ITEMS_PER_PAGE = 8;

let loans = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentPage = 1;
let filteredLoans = [];
let selectedEquipmentType = 'all';
let userProfile = JSON.parse(localStorage.getItem(USER_KEY)) || {
    name: 'User Profile',
    email: 'user@company.com',
    department: 'Office',
    avatar: null
};
let menuSettings = JSON.parse(localStorage.getItem(MENU_KEY)) || {
    showProfile: true,
    showSettings: true,
    showNotifications: true,
    showHelp: true
};

const equipmentTypes = {
    'Mouse': 'fas fa-mouse',
    'Keyboard': 'fas fa-keyboard',
    'Charger': 'fas fa-plug',
    'Headphones': 'fas fa-headphones',
    'Monitor': 'fas fa-desktop'
};

function getEquipmentType(id) {
    if (id.startsWith('M-')) return 'Mouse';
    if (id.startsWith('K-')) return 'Keyboard';
    if (id.startsWith('C-')) return 'Charger';
    if (id.startsWith('H-')) return 'Headphones';
    if (id.startsWith('MN-')) return 'Monitor';
    return 'Mouse';
}

function getEquipmentDescription(type) {
    const descriptions = {
        'Mouse': 'Logitech MX Master 3',
        'Keyboard': 'Apple Magic Keyboard',
        'Charger': 'USB-C Fast Charger',
        'Headphones': 'Sony WH-1000XM4',
        'Monitor': 'Dell UltraSharp 27"'
    };
    return descriptions[type] || type;
}

function saveLoans() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function showNotification(message) {
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notificationMessage');
    notificationMessage.textContent = message;
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function renderQuickOverview() {
    const overviewContainer = document.getElementById('quickOverview');
    const borrowedLoans = loans.filter(loan => loan.status === 'Borrowed');

    if (borrowedLoans.length === 0) {
        overviewContainer.innerHTML = '<p class="empty-state">No equipment currently borrowed</p>';
        return;
    }

    const typeCount = {};
    borrowedLoans.forEach(loan => {
        typeCount[loan.equipmentType] = (typeCount[loan.equipmentType] || 0) + 1;
    });

    overviewContainer.innerHTML = Object.entries(typeCount).map(([type, count]) => `
        <div class="overview-item">
            <div class="overview-item-left">
                <div class="overview-icon">
                    <i class="${equipmentTypes[type]}"></i>
                </div>
                <div class="overview-item-info">
                    <h4>${getEquipmentDescription(type)}</h4>
                    <span>${count} unit${count > 1 ? 's' : ''}</span>
                </div>
            </div>
            <span class="status-badge status-borrowed">Borrowed</span>
        </div>
    `).join('');
}

function renderTable() {
    const tbody = document.getElementById('loansTableBody');
    const searchTerm = document.getElementById('tableSearch').value.toLowerCase();
    const filterEquipment = document.getElementById('filterEquipmentType').value;
    const filterStatus = document.getElementById('filterStatus').value;

    filteredLoans = loans.filter(loan => {
        const matchesSearch = loan.employee.toLowerCase().includes(searchTerm) ||
                            loan.equipmentId.toLowerCase().includes(searchTerm) ||
                            loan.equipmentType.toLowerCase().includes(searchTerm);
        const matchesEquipment = !filterEquipment || loan.equipmentType === filterEquipment;
        const matchesStatus = !filterStatus || loan.status === filterStatus;
        return matchesSearch && matchesEquipment && matchesStatus;
    });

    const totalPages = Math.ceil(filteredLoans.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedLoans = filteredLoans.slice(start, start + ITEMS_PER_PAGE);

    if (paginatedLoans.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">No loans found</td>
            </tr>
        `;
    } else {
        tbody.innerHTML = paginatedLoans.map(loan => `
            <tr>
                <td>
                    <div class="equipment-icon-cell">
                        <div class="equipment-icon">
                            <i class="${equipmentTypes[loan.equipmentType]}"></i>
                        </div>
                        <span>${loan.equipmentId}</span>
                    </div>
                </td>
                <td>${getEquipmentDescription(loan.equipmentType)}</td>
                <td>${loan.employee}</td>
                <td>${formatDate(loan.loanDate)}</td>
                <td>
                    <span class="status-badge ${loan.status === 'Borrowed' ? 'status-borrowed' : 'status-available'}">
                        ${loan.status}
                    </span>
                </td>
                <td>
                    ${loan.status === 'Borrowed' ? `
                        <button class="btn-return" onclick="returnEquipment('${loan.id}')">
                            <i class="fas fa-sign-out-alt"></i> Return
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');

    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    pagination.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderTable();
}

function returnEquipment(id) {
    const index = loans.findIndex(loan => loan.id === id);
    if (index !== -1) {
        loans[index].status = 'Available';
        saveLoans();
        renderTable();
        renderQuickOverview();
        showNotification('Equipment marked as returned');
    }
}

function addLoan(loan) {
    loans.unshift(loan);
    saveLoans();
    renderTable();
    renderQuickOverview();
    showNotification('Loan registered successfully');
}

// User Profile Functions
function saveUserProfile() {
    localStorage.setItem(USER_KEY, JSON.stringify(userProfile));
}

function saveMenuSettings() {
    localStorage.setItem(MENU_KEY, JSON.stringify(menuSettings));
}

function updateUserProfileDisplay() {
    const headerAvatar = document.getElementById('headerAvatar');
    const headerUserName = document.getElementById('headerUserName');
    const dropdownAvatar = document.getElementById('dropdownAvatar');
    const dropdownUserName = document.getElementById('dropdownUserName');
    const dropdownUserEmail = document.getElementById('dropdownUserEmail');

    if (userProfile.avatar) {
        headerAvatar.innerHTML = `<img src="${userProfile.avatar}" alt="Avatar">`;
        dropdownAvatar.innerHTML = `<img src="${userProfile.avatar}" alt="Avatar">`;
    } else {
        headerAvatar.innerHTML = '<i class="fas fa-user"></i>';
        dropdownAvatar.innerHTML = '<i class="fas fa-user"></i>';
    }

    headerUserName.textContent = userProfile.name || 'User Profile';
    dropdownUserName.textContent = userProfile.name || 'User Profile';
    dropdownUserEmail.textContent = userProfile.email || 'user@company.com';
}

function updateMenuDisplay() {
    const menuProfile = document.getElementById('menuProfile');
    const menuSettings = document.getElementById('menuSettings');
    const menuNotifications = document.getElementById('menuNotifications');
    const menuHelp = document.getElementById('menuHelp');

    menuProfile.style.display = menuSettings.showProfile ? 'flex' : 'none';
    menuSettings.style.display = menuSettings.showSettings ? 'flex' : 'none';
    menuNotifications.style.display = menuSettings.showNotifications ? 'flex' : 'none';
    menuHelp.style.display = menuSettings.showHelp ? 'flex' : 'none';
}

function toggleDropdown() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('active');
}

function closeDropdown() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.remove('active');
}

function openProfileModal() {
    const modal = document.getElementById('profileModal');
    const profileAvatar = document.getElementById('profileAvatar');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profileDepartment = document.getElementById('profileDepartment');

    if (userProfile.avatar) {
        profileAvatar.innerHTML = `<img src="${userProfile.avatar}" alt="Avatar">`;
    } else {
        profileAvatar.innerHTML = '<i class="fas fa-user"></i>';
    }

    profileName.value = userProfile.name || '';
    profileEmail.value = userProfile.email || '';
    profileDepartment.value = userProfile.department || 'Office';

    modal.classList.add('active');
    closeDropdown();
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.remove('active');
}

function openSettingsModal() {
    const modal = document.getElementById('settingsModal');
    const showProfile = document.getElementById('showProfile');
    const showSettings = document.getElementById('showSettings');
    const showNotifications = document.getElementById('showNotifications');
    const showHelp = document.getElementById('showHelp');

    showProfile.checked = menuSettings.showProfile;
    showSettings.checked = menuSettings.showSettings;
    showNotifications.checked = menuSettings.showNotifications;
    showHelp.checked = menuSettings.showHelp;

    modal.classList.add('active');
    closeDropdown();
}

function closeSettingsModal() {
    document.getElementById('settingsModal').classList.remove('active');
}

function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            userProfile.avatar = event.target.result;
            saveUserProfile();
            updateUserProfileDisplay();

            const profileAvatar = document.getElementById('profileAvatar');
            profileAvatar.innerHTML = `<img src="${userProfile.avatar}" alt="Avatar">`;

            showNotification('Profile photo updated');
        };
        reader.readAsDataURL(file);
    }
}

function handleProfileSave() {
    const name = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();
    const department = document.getElementById('profileDepartment').value;

    if (!name || !email) {
        showNotification('Please fill in all fields');
        return;
    }

    userProfile.name = name;
    userProfile.email = email;
    userProfile.department = department;

    saveUserProfile();
    updateUserProfileDisplay();
    closeProfileModal();
    showNotification('Profile saved successfully');
}

function handleChangePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const storedPassword = localStorage.getItem('userPassword');

    if (!storedPassword && !currentPassword) {
        if (!newPassword || !confirmPassword) {
            showNotification('Please enter new password');
            return;
        }
    } else if (currentPassword !== storedPassword) {
        showNotification('Current password is incorrect');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match');
        return;
    }

    if (newPassword.length < 6) {
        showNotification('Password must be at least 6 characters');
        return;
    }

    localStorage.setItem('userPassword', newPassword);
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';

    showNotification('Password updated successfully');
}

function handleMenuSettingsSave() {
    menuSettings.showProfile = document.getElementById('showProfile').checked;
    menuSettings.showSettings = document.getElementById('showSettings').checked;
    menuSettings.showNotifications = document.getElementById('showNotifications').checked;
    menuSettings.showHelp = document.getElementById('showHelp').checked;

    saveMenuSettings();
    updateMenuDisplay();
    showNotification('Menu settings saved');
}

function togglePasswordVisibility(e) {
    const button = e.currentTarget;
    const targetId = button.dataset.target;
    const input = document.getElementById(targetId);
    const icon = button.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function initializeEventListeners() {
    // Loan Form
    document.getElementById('loanForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const employee = document.getElementById('employeeName').value;
        const equipmentId = document.getElementById('equipmentId').value.trim();

        if (!employee || !equipmentId) {
            showNotification('Please fill in all fields');
            return;
        }

        const equipmentType = selectedEquipmentType === 'all' ? getEquipmentType(equipmentId) : selectedEquipmentType;

        const newLoan = {
            id: Date.now().toString(),
            employee: employee,
            equipmentId: equipmentId,
            equipmentType: equipmentType,
            loanDate: new Date().toISOString(),
            status: 'Borrowed'
        };

        addLoan(newLoan);

        document.getElementById('employeeName').value = '';
        document.getElementById('equipmentId').value = '';
        selectedEquipmentType = 'all';
        updateEquipmentTags();
    });

    // Equipment Tags
    document.querySelectorAll('.tag-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectedEquipmentType = this.dataset.type;
            updateEquipmentTags();

            if (selectedEquipmentType !== 'all') {
                document.getElementById('equipmentSearch').value = selectedEquipmentType;
            } else {
                document.getElementById('equipmentSearch').value = '';
            }
        });
    });

    document.getElementById('equipmentSearch').addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        document.querySelectorAll('.tag-btn').forEach(btn => {
            const type = btn.dataset.type.toLowerCase();
            if (type === 'all') {
                btn.style.display = '';
            } else {
                btn.style.display = type.includes(searchTerm) ? '' : 'none';
            }
        });
    });

    document.getElementById('clearSearch').addEventListener('click', function() {
        document.getElementById('equipmentSearch').value = '';
        selectedEquipmentType = 'all';
        updateEquipmentTags();
        document.querySelectorAll('.tag-btn').forEach(btn => {
            btn.style.display = '';
        });
    });

    // Table Search and Filters
    document.getElementById('tableSearch').addEventListener('input', function() {
        currentPage = 1;
        renderTable();
    });

    document.getElementById('filterEquipmentType').addEventListener('change', function() {
        currentPage = 1;
        renderTable();
    });

    document.getElementById('filterStatus').addEventListener('change', function() {
        currentPage = 1;
        renderTable();
    });

    document.getElementById('globalSearch').addEventListener('input', function() {
        document.getElementById('tableSearch').value = this.value;
        currentPage = 1;
        renderTable();
    });

    // User Profile Dropdown
    document.getElementById('userProfileBtn').addEventListener('click', function(e) {
        e.stopPropagation();
        toggleDropdown();
    });

    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('userDropdown');
        if (!dropdown.contains(e.target) && !e.target.closest('.user-profile')) {
            closeDropdown();
        }
    });

    // Menu Items
    document.getElementById('menuProfile').addEventListener('click', function(e) {
        e.preventDefault();
        openProfileModal();
    });

    document.getElementById('menuSettings').addEventListener('click', function(e) {
        e.preventDefault();
        openSettingsModal();
    });

    document.getElementById('menuNotifications').addEventListener('click', function(e) {
        e.preventDefault();
        closeDropdown();
        showNotification('No new notifications');
    });

    document.getElementById('menuHelp').addEventListener('click', function(e) {
        e.preventDefault();
        closeDropdown();
        showNotification('Help documentation coming soon');
    });

    document.getElementById('menuLogout').addEventListener('click', function(e) {
        e.preventDefault();
        closeDropdown();
        showNotification('Logged out successfully');
    });

    // Profile Modal
    document.getElementById('closeProfileModal').addEventListener('click', closeProfileModal);
    document.getElementById('profileModal').addEventListener('click', function(e) {
        if (e.target === this) closeProfileModal();
    });

    document.getElementById('avatarInput').addEventListener('change', handleAvatarUpload);
    document.getElementById('saveProfile').addEventListener('click', handleProfileSave);

    // Settings Modal
    document.getElementById('closeSettingsModal').addEventListener('click', closeSettingsModal);
    document.getElementById('settingsModal').addEventListener('click', function(e) {
        if (e.target === this) closeSettingsModal();
    });

    document.getElementById('changePassword').addEventListener('click', handleChangePassword);
    document.getElementById('saveMenuSettings').addEventListener('click', handleMenuSettingsSave);

    // Toggle Password Visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', togglePasswordVisibility);
    });
}

function updateEquipmentTags() {
    document.querySelectorAll('.tag-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === selectedEquipmentType) {
            btn.classList.add('active');
        }
    });
}

function init() {
    initializeEventListeners();
    updateUserProfileDisplay();
    updateMenuDisplay();
    renderQuickOverview();
    renderTable();
}

document.addEventListener('DOMContentLoaded', init);
