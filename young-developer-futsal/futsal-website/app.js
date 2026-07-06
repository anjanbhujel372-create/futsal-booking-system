// ================= STATUS =================

function updateStatus() {
    const now = new Date();
    const hour = now.getHours();

    document.getElementById("time").innerText =
        "Time: " + now.toLocaleTimeString();

    document.getElementById("status").innerText =
        (hour >= 6 && hour < 19)
            ? "🟢 OPEN (6AM - 7PM)"
            : "🔴 CLOSED (6AM - 7PM)";
}

setInterval(updateStatus, 1000);
updateStatus();


// ================= BOOKING SYSTEM =================

let selectedSlot = null;

// structure: { "2026-07-06": ["6:00", "7:00"] }
let bookings = JSON.parse(localStorage.getItem("bookings")) || {};

// generate slots
function generateSlots() {

    const date = document.getElementById("dateInput").value;
    const slotsDiv = document.getElementById("slots");

    slotsDiv.innerHTML = "";

    if (!date) return;

    const bookedForDate = bookings[date] || [];

    for (let i = 6; i <= 19; i++) {

        let time = i + ":00";

        let slot = document.createElement("div");
        slot.classList.add("slot");
        slot.innerText = time;

        // if booked for THIS DATE
        if (bookedForDate.includes(time)) {
            slot.classList.add("booked");
        }

        slot.onclick = function () {

            if (slot.classList.contains("booked")) return;

            document.querySelectorAll(".slot")
                .forEach(s => s.classList.remove("selected"));

            slot.classList.add("selected");
            selectedSlot = time;
        };

        slotsDiv.appendChild(slot);
    }
}


// when date changes
document.getElementById("dateInput").addEventListener("change", () => {
    selectedSlot = null;
    generateSlots();
});


// booking function
function bookSlot() {

    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const date = document.getElementById("dateInput").value;

    if (!name || !phone || !date || !selectedSlot) {
        document.getElementById("msg").innerText =
            "⚠ Please fill all fields and select a slot!";
        return;
    }

    // init date array
    if (!bookings[date]) {
        bookings[date] = [];
    }

    // prevent duplicate booking
    if (bookings[date].includes(selectedSlot)) {
        document.getElementById("msg").innerText =
            "❌ Slot already booked!";
        return;
    }

    // save booking
    bookings[date].push(selectedSlot);

    localStorage.setItem("bookings", JSON.stringify(bookings));

    document.getElementById("msg").innerText =
        `✅ Booking confirmed for ${name} at ${selectedSlot} on ${date}`;

    selectedSlot = null;
    generateSlots();
}
// ================= ADMIN DATA =================

function loadAdmin() {

    let allBookings = JSON.parse(localStorage.getItem("bookings")) || {};

    let list = document.getElementById("bookingList");
    list.innerHTML = "";

    let total = 0;
    let todayCount = 0;

    let today = new Date().toISOString().split("T")[0];

    for (let date in allBookings) {

        allBookings[date].forEach((time, index) => {

            total++;

            if (date === today) {
                todayCount++;
            }

            let div = document.createElement("div");
            div.classList.add("booking-item");

            div.innerHTML = `
                <div>
                    <strong>${date}</strong> - ${time}
                </div>

                <button class="delete-btn" onclick="deleteBooking('${date}', '${time}')">
                    Delete
                </button>
            `;

            list.appendChild(div);
        });
    }

    document.getElementById("totalBookings").innerText = total;
    document.getElementById("todayBookings").innerText = todayCount;
}


// delete booking
function deleteBooking(date, time) {

    let allBookings = JSON.parse(localStorage.getItem("bookings")) || {};

    allBookings[date] = allBookings[date].filter(t => t !== time);

    if (allBookings[date].length === 0) {
        delete allBookings[date];
    }

    localStorage.setItem("bookings", JSON.stringify(allBookings));

    loadAdmin();
    generateSlots();
}


// update admin whenever booking happens
setInterval(loadAdmin, 2000);
loadAdmin();