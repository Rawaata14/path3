document.addEventListener('DOMContentLoaded', () => {
    let contactsData = [
        {
            photo: 'photos/Alice.jpg',
            name: 'Alice Cohen',
            phone: '052-7654321',
            email: 'alice@gmail.com',
            address: 'רחוב הרימון 12, ירושלים',
            note: 'חברה מהלימודים',
            favorite: false
        },
        {
            photo: 'photos/Bob.jpg',
            name: 'Bob Smith',
            phone: '050-1234567',
            email: 'bob@gmail.com',
            address: 'רחוב הדגל 10, תל אביב',
            note: 'חבר לעבודה',
            favorite: true
        },
        {
            photo: 'photos/Charlie.jpg',
            name: 'Charlie Levi',
            phone: '053-8888888',
            email: 'charlie@yahoo.com',
            address: 'דרך השלום 45, חיפה',
            note: 'שכן מהבניין',
            favorite: false
        },
        {
            photo: 'photos/Diana.jpg',
            name: 'Diana Kim',
            phone: '054-9876543',
            email: 'diana@walla.co.il',
            address: 'שדרות העצמאות 33, רמת גן',
            note: 'מדריכת כושר',
            favorite: true
        }
    ];
    let editIndex = null;

    const contactsListUL = document.querySelector('.contacts-list ul');
    const messageDiv = document.getElementById('message');
    const clearBtn = document.getElementById('clearBtn');
    const restoreBtn = document.getElementById('restoreBtn');
    const contactDetails = document.getElementById('contactDetails');
    const searchInput = document.getElementById('searchInput');

    const detailPhoto = document.getElementById('detailPhoto');
    const detailName = document.getElementById('detailName');
    const detailPhone = document.getElementById('detailPhone');
    const detailEmail = document.getElementById('detailEmail');
    const detailAddress = document.getElementById('detailAddress');
    const detailNote = document.getElementById('detailNote');

    const viewMode = document.getElementById('viewMode');
    const editForm = document.getElementById('editForm');

    const editName = document.getElementById('editName');
    const editPhone = document.getElementById('editPhone');
    const editEmail = document.getElementById('editEmail');
    const editAddress = document.getElementById('editAddress');
    const editNote = document.getElementById('editNote');
    const cancelEditBtn = document.getElementById('cancelEdit');

    const deleteIcon = document.querySelector('.delete-icon');
    const closeDetailsBtn = document.getElementById('closeDetails');

    let backUpList = [];

    // --- רינדור רשימת אנשי קשר ---
    function renderContacts(list = contactsData) {
        contactsListUL.innerHTML = '';

        // בדיקה אם יש מועדפים
        const hasFavorites = list.some(c => c.favorite);

        // מיון דינמי: אם יש מועדפים - מועדפים למעלה, אחרת לפי א"ב
        list.sort((a, b) => {
            if (hasFavorites) {
                return (b.favorite === true) - (a.favorite === true);
            } else {
                return a.name.localeCompare(b.name);
            }
        });

        list.forEach((contact, index) => {
            const newItem = document.createElement('li');
            newItem.className = 'contact-item';
            newItem.dataset.index = index;

            newItem.innerHTML = `
            <img src="${contact.photo || 'images/default.png'}" class="contact-photo" alt="Contact Photo" />
            <div class="contact-info">
                <div class="contact-name">${contact.name}</div>
                <div class="contact-phone">${contact.phone}</div>
            </div>
            <div class="contact-actions">
                <a href="#" title="Toggle Favorite" class="action-icon toggle-favorite">${contact.favorite ? '⭐' : '☆'}</a>
                <a href="#" title="View Details" class="action-icon view-details">🔍</a>
                <a href="#" title="Delete Contact" class="action-icon delete-contact">🗑️</a>
            </div>
        `;

            // כפתור ⭐ עובד אחרי שהתווסף ל־DOM
            const favoriteBtn = newItem.querySelector('.toggle-favorite');
            favoriteBtn.addEventListener('click', (e) => {
                e.preventDefault();
                contact.favorite = !contact.favorite;
                renderContacts(); // לרנדר מחדש כדי לעדכן את המיון והאייקון
            });

            // אפקט hover
            newItem.addEventListener('mouseover', () => {
                newItem.classList.add('hovered');
            });
            newItem.addEventListener('mouseout', () => {
                newItem.classList.remove('hovered');
            });

            contactsListUL.appendChild(newItem);
        });
    }

    // --- טיפול בלחיצות עם event delegation ---
    contactsListUL.addEventListener('click', (e) => {
        e.preventDefault();

        const target = e.target;
        const li = target.closest('li.contact-item');
        if (!li) return; // אם לא לחצו על פריט ברשימה - לצאת

        const index = li.dataset.index;

        if (target.classList.contains('view-details')) {
            showContactDetails(index);
        } else if (target.classList.contains('delete-contact')) {
            const contact = contactsData[index];
            if (confirm(`Are you sure you want to delete ${contact.name}?`)) {
                contactsData.splice(index, 1);
                renderContacts();
                messageDiv.textContent = `Contact ${contact.name} was deleted successfully.`;
                messageDiv.style.color = 'green';
                closeDetails();
            }
        }
    });

    // --- הצגת פרטי איש קשר (תצוגה רגילה) ---
    function showContactDetails(index) {
        const contact = contactsData[index];
        editIndex = Number(index);

        detailPhoto.src = contact.photo || 'images/default.png';
        detailName.textContent = contact.name;
        detailPhone.textContent = contact.phone;
        detailEmail.textContent = contact.email || 'No email';
        detailAddress.textContent = contact.address || 'No address';
        detailNote.textContent = contact.note || '';

        // הצגת תצוגה רגילה, הסתרת טופס עריכה
        viewMode.style.display = 'block';
        editForm.style.display = 'none';

        contactDetails.style.display = 'block';

        // מאזין לעריכה - רק כאן
        const editIcon = document.querySelector('.edit-icon');
        if (editIcon) {
            editIcon.onclick = () => {
                if (editIndex === null) return;

                editName.value = contact.name;
                editPhone.value = contact.phone;
                editEmail.value = contact.email || '';
                editAddress.value = contact.address || '';
                editNote.value = contact.note || '';

                viewMode.style.display = 'none';
                editForm.style.display = 'block';

                messageDiv.textContent = '';
            };
        }
    }

    // --- שמירת שינויים בעריכה ---
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = editName.value.trim();
        const phone = editPhone.value.trim();
        const email = editEmail.value.trim();
        const address = editAddress.value.trim();
        const note = editNote.value.trim();

        if (!name || !phone) {
            messageDiv.textContent = 'Name and phone are required!';
            messageDiv.style.color = 'red';
            return;
        }

        if (contactsData.some((c, i) => i !== editIndex && c.name.toLowerCase() === name.toLowerCase())) {
            messageDiv.textContent = 'A contact with this name already exists!';
            messageDiv.style.color = 'red';
            return;
        }

        contactsData[editIndex] = { ...contactsData[editIndex], name, phone, email, address, note };
        messageDiv.textContent = `Contact ${name} was updated successfully.`;
        messageDiv.style.color = 'green';

        renderContacts();
        showContactDetails(editIndex);
    });

    // --- ביטול עריכה ---
    cancelEditBtn.onclick = () => {
        showContactDetails(editIndex);
        messageDiv.textContent = '';
    };

    // --- מחיקת איש קשר מהפופאפ ---
    deleteIcon.onclick = () => {
        if (editIndex === null) return;
        if (confirm(`Are you sure you want to delete ${contactsData[editIndex].name}?`)) {
            contactsData.splice(editIndex, 1);
            renderContacts();
            messageDiv.textContent = 'Contact was deleted successfully.';
            messageDiv.style.color = 'green';
            closeDetails();
        }
    };

    // --- סגירת הפופאפ ---
    closeDetailsBtn.onclick = () => {
        closeDetails();
    };

    const cancelBtn = document.getElementById('cancelAddPopup');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            document.getElementById('addPopup').style.display = 'none';
        });
    }

    function closeDetails() {
        contactDetails.style.display = 'none';
        editIndex = null;
        messageDiv.textContent = '';
    }

    // --- חיפוש ---
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim().toLowerCase();
        const filteredContacts = contactsData.filter(contact =>
            contact.name.toLowerCase().includes(query)
        );
        renderContacts(filteredContacts);
        closeDetails();
    });

    // --- מחיקה של כל אנשי הקשר ---
    clearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (contactsData.length === 0) {
            messageDiv.textContent = 'No contacts to delete.';
            messageDiv.style.color = 'red';
            return;
        }
        if (confirm('Are you sure you want to delete all contacts?')) {
            backUpList = contactsData.map(contact => ({ ...contact }));
            contactsData = [];
            renderContacts();
            messageDiv.textContent = 'All contacts have been deleted.';
            messageDiv.style.color = 'green';
            closeDetails();
        }
    });

    // --- שחזור אנשי קשר ---
    restoreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (backUpList.length === 0) {
            messageDiv.textContent = 'No backup to restore.';
            messageDiv.style.color = 'red';
            return;
        }
        contactsData = backUpList.map(contact => ({ ...contact }));
        renderContacts();
        messageDiv.textContent = 'Contacts restored.';
        messageDiv.style.color = 'green';
        closeDetails();
    });

    const openAddPopupBtn = document.getElementById('openAddPopupBtn');
    const addPopup = document.getElementById('addPopup');
    const closeAddPopup = document.getElementById('closeAddPopup');
    const popupAddContactForm = document.getElementById('popupAddContactForm');

    openAddPopupBtn.addEventListener('click', () => {
        addPopup.style.display = 'flex';
    });

    closeAddPopup.addEventListener('click', () => {
        addPopup.style.display = 'none';
    });

    popupAddContactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('popupName').value.trim();
        const phone = document.getElementById('popupPhone').value.trim();
        const email = document.getElementById('popupEmail').value.trim();
        const address = document.getElementById('popupAddress').value.trim();
        const note = document.getElementById('popupNote').value.trim();

        if (!name || !phone) {
            alert('Name and phone are required!');
            return;
        }

        if (contactsData.some(c => c.name.toLowerCase() === name.toLowerCase())) {
            alert('Contact with this name already exists!');
            return;
        }

        contactsData.push({
            photo: 'images/default.png',
            name,
            phone,
            email,
            address,
            note,
        });

        renderContacts();
        addPopup.style.display = 'none';
        popupAddContactForm.reset();
    });
    
    renderContacts();
});
