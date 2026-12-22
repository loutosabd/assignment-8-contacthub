
/* ===================== ContactHub - main.js ===================== */
var STORAGE_KEY = "contacthub_contacts";

/* ---------- Elements ---------- */

var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");
var searchInput = document.getElementById("searchInput");

var totalEl = document.getElementById("totalContacts");
var favCountEl = document.getElementById("favoritesCount");
var emgCountEl = document.getElementById("emergencyCount");
var contactsCountEl = document.getElementById("contactsCount");

var modalEl = document.getElementById("addContactModal");
var modalTitle = document.getElementById("addContactModalLabel");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");

var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");

var nameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");

var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");

/* ---------- State ---------- */

var contacts = saveContactsFromStorage();
var editingId = null;
var currentPhoto = "";

var AVATAR_COLORS = [
    "bg-primary",
    "bg-danger",
    "bg-success",
    "bg-warning",
    "bg-info",
    "bg-secondary"
];

/* ---------- LocalStorage ---------- */

function saveContactsFromStorage() {
    try {
        var raw = localStorage.getItem(STORAGE_KEY);

        if (raw === null) {
            var seed = [
                {
                    id: 1,
                    name: "Alyssa Larsen",
                    phone: "01050079305",
                    email: "hevufohejy@mailinator.com",
                    address: "Possimus veniam co",
                    group: "other",
                    notes: "",
                    isFavorite: false,
                    isEmergency: false,
                    photo: ""
                },
                {
                    id: 2,
                    name: "Uta Salas",
                    phone: "01050079307",
                    email: "damuluvuca@mailinator.com",
                    address: "Architecto omnis qui",
                    group: "family",
                    notes: "",
                    isFavorite: true,
                    isEmergency: true,
                    photo: ""
                }
            ];

            localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
            return seed;
        }

        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];

    } catch (e) {
        console.error("Storage loading error:", e);
        return [];
    }
}

function saveContacts() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
        return true;

    } catch (e) {
        console.error("Storage saving error:", e);

        Swal.fire({
            icon: "error",
            title: "Storage full",
            text: "Could not save data. Try removing some photos."
        });

        return false;
    }
}
// ///////////////////////////////////////////
/* ---------- Helpers ---------- */

function escapeHTML(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getInitials(name) {
    var parts = String(name || "").trim().split(/\s+/);

    if (!parts[0]) return "?";

    var letters = parts.length > 1
        ? parts[0][0] + parts[1][0]
        : parts[0].slice(0, 2);

    return letters.toUpperCase();
}

function colorFor(id) {
    return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

function cleanPhone(phone) {
    return String(phone || "").replace(/[\s\-()]/g, "");
}

function normalizePhone(phone) {
    return cleanPhone(phone).replace(/^(\+20|0020|0)/, "");
}

function findIndexById(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) return i;
    }
    return -1;
}

function toast(title, text) {
    Swal.fire({
        icon: "success",
        title: title,
        text: text,
        timer: 1800,
        showConfirmButton: false
    });
}

/* ---------- Avatar ---------- */

function avatarHTML(c, cls) {
    if (
        c.photo &&
        /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(c.photo)
    ) {
        return '<div class="' + cls + '" style="padding:0;overflow:hidden">' +
            '<img src="' + c.photo + '" alt="" style="width:100%;height:100%;object-fit:cover">' +
            '</div>';
    }

    return '<div class="' + cls + ' ' + colorFor(c.id) + '">' +
        escapeHTML(getInitials(c.name)) +
        '</div>';
}

/* ---------- Search ---------- */

function getFiltered() {
    var q = searchInput.value.trim().toLowerCase();

    if (q === "") return contacts;

    var qDigits = q.replace(/\D/g, "");
    var result = [];

    for (var i = 0; i < contacts.length; i++) {
        var c = contacts[i];

        var match =
            (c.name || "").toLowerCase().indexOf(q) !== -1 ||
            (c.email || "").toLowerCase().indexOf(q) !== -1 ||
            String(c.phone || "").toLowerCase().indexOf(q) !== -1 ||
            (qDigits !== "" &&
                cleanPhone(c.phone).indexOf(qDigits) !== -1);

        if (match) result.push(c);
    }

    return result;
}

/* ---------- Contact Card ---------- */

function cardHTML(c) {
    var linkStyle =
        "text-decoration:none;display:inline-flex;align-items:center;justify-content:center";

    var tags = "";

    if (c.group) {
        tags += '<span class="tag ' + escapeHTML(c.group) + '">' +
            escapeHTML(c.group.charAt(0).toUpperCase() + c.group.slice(1)) +
            '</span>';
    }

    if (c.isEmergency) {
        tags += '<span class="tag emergency">' +
            '<i class="fas fa-heartbeat"></i> Emergency</span>';
    }

    var emailBtn = c.email
        ? '<a class="contact-action email" title="Email" href="mailto:' +
        escapeHTML(c.email) + '" style="' + linkStyle + '">' +
        '<i class="fas fa-envelope"></i></a>'
        : '<button class="contact-action email" title="No email saved" onclick="noEmail(' +
        c.id + ')"><i class="fas fa-envelope"></i></button>';

    return '' +
        '<div class="col-md-6">' +
        '<div class="contact-card">' +

        '<div class="contact-header">' +
        avatarHTML(c, "contact-avatar") +
        '<div class="contact-info">' +
        '<h4>' + escapeHTML(c.name) + '</h4>' +
        '</div>' +
        '</div>' +

        '<div class="contact-details">' +

        '<div class="contact-detail phone">' +
        '<i class="fas fa-phone"></i>' +
        '<span>' + escapeHTML(c.phone) + '</span>' +
        '</div>' +

        (c.email
            ? '<div class="contact-detail email">' +
            '<i class="fas fa-envelope"></i>' +
            '<span>' + escapeHTML(c.email) + '</span></div>'
            : '') +

        (c.address
            ? '<div class="contact-detail address">' +
            '<i class="fas fa-map-marker-alt"></i>' +
            '<span>' + escapeHTML(c.address) + '</span></div>'
            : '') +

        '</div>' +

        (tags ? '<div class="contact-tags">' + tags + '</div>' : '') +

        '<div class="contact-actions">' +

        '<a class="contact-action call" title="Call" href="tel:' +
        escapeHTML(cleanPhone(c.phone)) +
        '" style="' + linkStyle + '">' +
        '<i class="fas fa-phone"></i></a>' +

        emailBtn +

        '<button class="contact-action favorite ' +
        (c.isFavorite ? 'active' : '') +
        '" title="Favorite" onclick="toggleFavorite(' + c.id + ')">' +
        '<i class="' + (c.isFavorite ? 'fas' : 'far') +
        ' fa-star"></i></button>' +

        '<button class="contact-action emergency ' +
        (c.isEmergency ? 'active' : '') +
        '" title="Emergency" onclick="toggleEmergency(' + c.id + ')">' +
        '<i class="' + (c.isEmergency ? 'fas' : 'far') +
        ' fa-heart"></i></button>' +

        '<button class="contact-action" title="Edit" onclick="editContact(' +
        c.id + ')"><i class="fas fa-edit"></i></button>' +

        '<button class="contact-action delete" title="Delete" onclick="deleteContact(' +
        c.id + ')"><i class="fas fa-trash"></i></button>' +

        '</div>' +
        '</div>' +
        '</div>';
}

/* ---------- Sidebar Card ---------- */

function sidebarCardHTML(c) {
    return '' +
        '<div class="sidebar-contact-card">' +

        avatarHTML(c, "sidebar-contact-avatar") +

        '<div class="sidebar-contact-info">' +
        '<h5>' + escapeHTML(c.name) + '</h5>' +
        '<p>' + escapeHTML(c.phone) + '</p>' +
        '</div>' +

        '<a class="sidebar-call-btn favorites-call" href="tel:' +
        escapeHTML(cleanPhone(c.phone)) +
        '" title="Call" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center">' +
        '<i class="fas fa-phone"></i></a>' +
        '</div>';
}
/////////////////
/* ---------- Render ---------- */

function render() {
    var list = getFiltered();
    var html = "";
    var favHtml = "";
    var emgHtml = "";
    var favCount = 0;
    var emgCount = 0;
    var i;

    if (list.length === 0) {
        html = '<div class="col-12">' +
            '<p class="alert alert-danger text-center">No contacts found</p>' +
            '</div>';
    } else {
        for (i = 0; i < list.length; i++) {
            html += cardHTML(list[i]);
        }
    }

    rowData.innerHTML = html;

    for (i = 0; i < contacts.length; i++) {

        if (contacts[i].isFavorite) {
            favHtml += sidebarCardHTML(contacts[i]);
            favCount++;
        }

        if (contacts[i].isEmergency) {
            emgHtml += sidebarCardHTML(contacts[i]);
            emgCount++;
        }
    }

    favoritesList.innerHTML = favHtml ||
        '<p class="text-muted text-center my-3">No favorites yet</p>';

    emergencyList.innerHTML = emgHtml ||
        '<p class="text-muted text-center my-3">No emergency contacts</p>';

    totalEl.textContent = contacts.length;
    favCountEl.textContent = favCount;
    emgCountEl.textContent = emgCount;
    contactsCountEl.textContent = contacts.length;
}

/* ---------- Validation ---------- */

function showError(input, msg) {
    input.classList.add("is-invalid");

    var fb = input.parentElement.querySelector(".invalid-feedback");

    if (!fb) {
        fb = document.createElement("div");
        fb.className = "invalid-feedback";
        input.parentElement.appendChild(fb);
    }
    fb.textContent = msg;
}

function clearFieldError(input) {
    input.classList.remove("is-invalid");
    var fb = input.parentElement.querySelector(".invalid-feedback");
    if (fb) fb.remove();
}
function clearErrors() {
    var inputs = [
        nameInput,
        phoneInput,
        emailInput,
        addressInput
    ];
    for (var i = 0; i < inputs.length; i++) {
        clearFieldError(inputs[i]);
    }
}
function validate() {
    clearErrors();
    var valid = true;

    var name = nameInput.value.trim();
    var phone = cleanPhone(phoneInput.value);
    var email = emailInput.value.trim();

    if (name === "") {
        showError(nameInput, "Name is required");
        valid = false;
    } else if (name.length < 2 || name.length > 50) {
        showError(nameInput, "Name must be 2–50 characters");
        valid = false;
    } else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(name)) {
        showError(nameInput, "Name can contain letters and spaces only");
        valid = false;
    }

    if (phone === "") {
        showError(phoneInput, "Phone number is required");
        valid = false;
    } else if (!/^(\+20|0020|0)?1[0125]\d{8}$/.test(phone)) {
        showError(
            phoneInput,
            "Enter a valid Egyptian number, e.g. 01012345678"
        );
        valid = false;
    } else {
        for (var i = 0; i < contacts.length; i++) {
            if (
                contacts[i].id !== editingId &&
                normalizePhone(contacts[i].phone) === normalizePhone(phone)
            ) {
                showError(phoneInput, "This phone number already exists");
                valid = false;
                break;
            }
        }
    }

    if (email !== "" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        showError(emailInput, "Enter a valid email address");
        valid = false;
    }

    if (addressInput.value.trim().length > 100) {
        showError(addressInput, "Address is too long (max 100)");
        valid = false;
    }

    return valid;
}

/////////////////
/* ---------- Photo ---------- */

function setPreview(src) {
    photoPreview.innerHTML = src
        ? '<img src="' + src +
        '" alt="Preview" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">'
        : '<i class="fas fa-user"></i>';
}

function handlePhoto() {
    var file = photoInput.files[0];

    if (!file) return;

    if (file.type.indexOf("image/") !== 0) {
        Swal.fire({
            icon: "error",
            title: "Invalid file",
            text: "Please choose an image."
        });

        photoInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
            icon: "error",
            title: "Image too large",
            text: "Please choose an image smaller than 5 MB."
        });

        photoInput.value = "";
        return;
    }

    var reader = new FileReader();

    reader.onload = function () {
        var img = new Image();

        img.onload = function () {
            var size = 200;

            var canvas = document.createElement("canvas");

            canvas.width = size;
            canvas.height = size;

            var s = Math.min(img.width, img.height);

            canvas.getContext("2d").drawImage(
                img,
                (img.width - s) / 2,
                (img.height - s) / 2,
                s,
                s,
                0,
                0,
                size,
                size
            );

            currentPhoto = canvas.toDataURL("image/jpeg", 0.8);

            setPreview(currentPhoto);
        };

        img.onerror = function () {
            Swal.fire({
                icon: "error",
                title: "Invalid image",
                text: "Could not read this image."
            });
        };

        img.src = reader.result;
    };

    reader.onerror = function () {
        Swal.fire({
            icon: "error",
            title: "File error",
            text: "Could not read the selected file."
        });
    };

    reader.readAsDataURL(file);
}

/* ---------- Modal Modes ---------- */

function setAddMode() {
    editingId = null;
    currentPhoto = "";

    document.getElementById("contactForm").reset();

    photoInput.value = "";

    clearErrors();
    setPreview("");

    modalTitle.textContent = "Add New Contact";

    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}

function readForm() {
    return {
        name: nameInput.value.trim().replace(/\s+/g, " "),
        phone: cleanPhone(phoneInput.value),
        email: emailInput.value.trim(),
        address: addressInput.value.trim(),
        group: groupInput.value,
        notes: notesInput.value.trim(),
        isFavorite: favoriteInput.checked,
        isEmergency: emergencyInput.checked,
        photo: currentPhoto
    };
}

/* ---------- CREATE ---------- */

function addContact() {
    if (!validate()) return;

    var data = readForm();

    data.id = Date.now();

    if (findIndexById(data.id) !== -1) {
        data.id++;
    }

    contacts.unshift(data);

    if (!saveContacts()) {
        contacts.shift();
        return;
    }

    render();

    bootstrap.Modal.getOrCreateInstance(modalEl).hide();

    toast("Added!", data.name + " was added successfully.");
}

/* ---------- UPDATE ---------- */

function editContact(id) {
    var index = findIndexById(id);

    if (index === -1) return;

    var c = contacts[index];

    setAddMode();

    editingId = id;
    currentPhoto = c.photo || "";

    nameInput.value = c.name;
    phoneInput.value = c.phone;
    emailInput.value = c.email || "";
    addressInput.value = c.address || "";
    groupInput.value = c.group || "";
    notesInput.value = c.notes || "";

    favoriteInput.checked = !!c.isFavorite;
    emergencyInput.checked = !!c.isEmergency;

    setPreview(currentPhoto);

    modalTitle.textContent = "Edit Contact";

    saveBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function updateContact() {
    if (editingId === null || !validate()) return;

    var index = findIndexById(editingId);

    if (index === -1) return;

    var data = readForm();

    data.id = editingId;

    var oldContact = contacts[index];

    contacts[index] = data;

    if (!saveContacts()) {
        contacts[index] = oldContact;
        return;
    }

    render();

    bootstrap.Modal.getOrCreateInstance(modalEl).hide();

    toast("Updated!", data.name + " was updated successfully.");
}

///////////////////
/* ---------- DELETE ---------- */

function deleteContact(id) {
    var index = findIndexById(id);

    if (index === -1) return;

    var name = contacts[index].name;

    Swal.fire({
        icon: "warning",
        title: "Are you sure?",
        text: "Do you really want to delete " + name + "?",
        showCancelButton: true,
        confirmButtonColor: "#dc3545",
        confirmButtonText: "Yes, delete it",
        cancelButtonText: "Cancel"

    }).then(function (res) {

        if (!res.isConfirmed) return;

        var deleteIndex = findIndexById(id);

        if (deleteIndex === -1) return;

        var deletedContact = contacts.splice(deleteIndex, 1)[0];

        if (!saveContacts()) {
            contacts.splice(deleteIndex, 0, deletedContact);
            return;
        }

        render();

        toast("Deleted!", name + " has been deleted.");

    });
}

/* ---------- Favorites ---------- */

function toggleFavorite(id) {
    var index = findIndexById(id);

    if (index === -1) return;

    contacts[index].isFavorite = !contacts[index].isFavorite;

    if (!saveContacts()) {
        contacts[index].isFavorite = !contacts[index].isFavorite;
        return;
    }

    render();
}

/* ---------- Emergency ---------- */

function toggleEmergency(id) {
    var index = findIndexById(id);

    if (index === -1) return;

    contacts[index].isEmergency = !contacts[index].isEmergency;

    if (!saveContacts()) {
        contacts[index].isEmergency = !contacts[index].isEmergency;
        return;
    }

    render();
}

/* ---------- No Email ---------- */

function noEmail(id) {
    var index = findIndexById(id);

    if (index === -1) return;

    var c = contacts[index];

    Swal.fire({
        icon: "info",
        title: "No email",
        text: c.name +
            " has no email address. Edit the contact to add one."
    });
}

/* ---------- Search Event ---------- */

searchInput.addEventListener("input", function () {
    render();
});
render();