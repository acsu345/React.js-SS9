"use strict";
var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
const USD_TO_VND = 25000;
class Passenger {
    constructor(passengerId, name, passportNumber) {
        this.passengerId = passengerId;
        this.name = name;
        this.passportNumber = passportNumber;
    }
    getDetails() {
        return `PassengerID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`;
    }
}
class Flight {
    constructor(flightNumber, origin, destination, departureTime, capacity, bookedSeats, baseFareVND) {
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.capacity = capacity;
        this.bookedSeats = bookedSeats;
        this.baseFareVND = baseFareVND;
    }
    bookSeat() {
        if (this.isFull())
            return false;
        this.bookedSeats += 1;
        return true;
    }
    bookSeats(n) {
        if (this.bookedSeats + n > this.capacity)
            return false;
        this.bookedSeats += n;
        return true;
    }
    isFull() {
        return this.bookedSeats >= this.capacity;
    }
    getInfo() {
        return `[${this.getType()}] ${this.flightNumber} ${this.origin}→${this.destination} | ` +
            `Departs: ${this.departureTime.toLocaleString()} | Seats: ${this.bookedSeats}/${this.capacity} | ` +
            `Fare: ${this.baseFareVND.toLocaleString()} VND`;
    }
}
class DomesticFlight extends Flight {
    calculateBaggageFee(weightKg) {
        return 50000 * weightKg;
    }
    getType() { return "Domestic"; }
}
class InternationalFlight extends Flight {
    calculateBaggageFee(weightKg) {
        return 10 * USD_TO_VND * weightKg;
    }
    getType() { return "International"; }
}
class Booking {
    constructor(bookingId, passenger, flight, numberOfTickets, totalCost, baggageWeightKg = 0) {
        this.bookingId = bookingId;
        this.passenger = passenger;
        this.flight = flight;
        this.numberOfTickets = numberOfTickets;
        this.totalCost = totalCost;
        this.baggageWeightKg = baggageWeightKg;
    }
    getBookingDetails() {
        return `BookingID: ${this.bookingId} | Passenger: ${this.passenger.name} | Flight: ${this.flight.flightNumber} | ` +
            `Tickets: ${this.numberOfTickets} | Baggage: ${this.baggageWeightKg} kg | ` +
            `Total: ${this.totalCost.toLocaleString()} VND`;
    }
}
class GenericRepository {
    constructor() {
        this.items = [];
    }
    add(item) { this.items.push(item); }
    getAll() { return this.items; }
    find(predicate) {
        return this.items.find(predicate);
    }
    findIndex(predicate) {
        return this.items.findIndex(predicate);
    }
    remove(predicate) {
        this.items = this.items.filter(i => !predicate(i));
    }
}
class AirlineManager {
    constructor() {
        this.flightRepo = new GenericRepository();
        this.passengerRepo = new GenericRepository();
        this.bookingRepo = new GenericRepository();
        this.nextPassengerId = 1;
        this.nextBookingId = 1;
    }
    addFlight(flight) {
        const existed = this.flightRepo.find(f => f.flightNumber === flight.flightNumber);
        if (existed) {
            console.log("Flight number already exists.");
            return;
        }
        this.flightRepo.add(flight);
        console.log("Flight added.");
    }
    addPassenger(name, passportNumber) {
        const p = new Passenger(this.nextPassengerId++, name, passportNumber);
        this.passengerRepo.add(p);
        console.log("Passenger added.");
        return p;
    }
    createBooking(passengerId, flightNumber, numberOfTickets, baggageWeightKg = 0) {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        if (!passenger) {
            console.log("Passenger not found.");
            return null;
        }
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Flight not found.");
            return null;
        }
        if (!flight.bookSeats(numberOfTickets)) {
            console.log("Not enough seats.");
            return null;
        }
        const ticketCost = numberOfTickets * flight.baseFareVND;
        const baggageFee = flight.calculateBaggageFee(baggageWeightKg);
        const total = ticketCost + baggageFee;
        const booking = new Booking(this.nextBookingId++, passenger, flight, numberOfTickets, total, baggageWeightKg);
        this.bookingRepo.add(booking);
        console.log("✅ Booking created.");
        return booking;
    }
    cancelBooking(bookingId) {
        const idx = this.bookingRepo.findIndex(b => b.bookingId === bookingId);
        if (idx === -1) {
            console.log("Booking not found.");
            return;
        }
        const booking = this.bookingRepo.getAll()[idx];
        booking.flight.bookedSeats = Math.max(0, booking.flight.bookedSeats - booking.numberOfTickets);
        this.bookingRepo.remove(b => b.bookingId === bookingId);
        console.log(" Booking canceled.");
    }
    listAvailableFlights(origin, destination) {
        const flights = this.flightRepo
            .getAll()
            .filter(f => f.origin.toLowerCase() === origin.toLowerCase()
            && f.destination.toLowerCase() === destination.toLowerCase()
            && !f.isFull());
        if (flights.length === 0)
            console.log("Không có chuyến phù hợp.");
        flights.forEach(f => console.log(f.getInfo()));
    }
    listBookingsByPassenger(passengerId) {
        const bookings = this.bookingRepo.getAll().filter(b => b.passenger.passengerId === passengerId);
        if (bookings.length === 0) {
            console.log("Chưa có giao dịch.");
            return;
        }
        bookings.forEach(b => console.log(b.getBookingDetails()));
    }
    calculateTotalRevenue() {
        const total = this.bookingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0);
        return total;
    }
    countFlightsByType() {
        const count = this.flightRepo.getAll().reduce((acc, f) => {
            const key = f.getType();
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        console.log("📊 Flights by type:", count);
    }
    updateFlightTime(flightNumber, newDepartureTime) {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("❌ Flight not found.");
            return;
        }
        flight.departureTime = newDepartureTime;
        console.log("✅ Departure time updated:", flight.getInfo());
    }
    getFlightPassengerList(flightNumber) {
        const bookings = this.bookingRepo.getAll().filter(b => b.flight.flightNumber === flightNumber);
        if (bookings.length === 0) {
            console.log("Chưa có hành khách.");
            return;
        }
        const mapCount = new Map();
        bookings.forEach(b => {
            const cur = mapCount.get(b.passenger.passengerId);
            if (cur)
                cur.tickets += b.numberOfTickets;
            else
                mapCount.set(b.passenger.passengerId, { passenger: b.passenger, tickets: b.numberOfTickets });
        });
        const list = Array.from(mapCount.values()).map(x => `${x.passenger.name} - ${x.tickets} vé`);
        console.log(`👥 Passenger list for flight ${flightNumber}:`);
        list.forEach(s => console.log(" - " + s));
    }
    getAllFlights() { return this.flightRepo.getAll(); }
    getAllPassengers() { return this.passengerRepo.getAll(); }
    getAllBookings() { return this.bookingRepo.getAll(); }
}
const manager = new AirlineManager();
let choice;
do {
    console.log(`
===== AIRLINE MENU =====
1. Thêm hành khách
2. Thêm chuyến bay (nội địa/quốc tế)
3. Tạo giao dịch đặt vé
4. Hủy giao dịch đặt vé
5. Hiển thị chuyến bay còn chỗ theo điểm đi/đến
6. Hiển thị vé đã đặt của một hành khách
7. Tính tổng doanh thu
8. Đếm số chuyến bay nội địa/quốc tế
9. Cập nhật giờ bay
10. Xem danh sách hành khách của một chuyến bay
11. Thoát
  `);
    choice = Number((_a = prompt("Nhập lựa chọn (1-11): ")) !== null && _a !== void 0 ? _a : "11");
    switch (choice) {
        case 1: {
            const name = ((_b = prompt("Tên hành khách: ")) !== null && _b !== void 0 ? _b : "").trim();
            const passport = ((_c = prompt("Số hộ chiếu: ")) !== null && _c !== void 0 ? _c : "").trim();
            manager.addPassenger(name, passport);
            break;
        }
        case 2: {
            const type = ((_d = prompt("Loại (1-Nội địa, 2-Quốc tế): ")) !== null && _d !== void 0 ? _d : "").trim();
            const flightNumber = ((_e = prompt("Số hiệu chuyến bay (duy nhất): ")) !== null && _e !== void 0 ? _e : "").trim();
            const origin = ((_f = prompt("Nơi đi: ")) !== null && _f !== void 0 ? _f : "").trim();
            const destination = ((_g = prompt("Nơi đến: ")) !== null && _g !== void 0 ? _g : "").trim();
            const depStr = ((_h = prompt("Thời gian khởi hành (YYYY-MM-DD HH:MM): ")) !== null && _h !== void 0 ? _h : "").trim();
            const capacity = Number((_j = prompt("Sức chứa (số ghế): ")) !== null && _j !== void 0 ? _j : "0");
            const baseFare = Number((_k = prompt("Giá vé cơ bản (VND/ghế): ")) !== null && _k !== void 0 ? _k : "0");
            const dep = new Date(depStr.replace(" ", "T"));
            let flight;
            if (type === "1") {
                flight = new DomesticFlight(flightNumber, origin, destination, dep, capacity, 0, baseFare);
            }
            else {
                flight = new InternationalFlight(flightNumber, origin, destination, dep, capacity, 0, baseFare);
            }
            manager.addFlight(flight);
            break;
        }
        case 3: {
            const pid = Number((_l = prompt("Passenger ID: ")) !== null && _l !== void 0 ? _l : "0");
            const fnum = ((_m = prompt("Flight number: ")) !== null && _m !== void 0 ? _m : "").trim();
            const tickets = Number((_o = prompt("Số vé: ")) !== null && _o !== void 0 ? _o : "0");
            const baggage = Number((_p = prompt("Tổng kg hành lý (cả booking): ")) !== null && _p !== void 0 ? _p : "0");
            const booking = manager.createBooking(pid, fnum, tickets, baggage);
            if (booking)
                console.log(booking.getBookingDetails());
            break;
        }
        case 4: {
            const bid = Number((_q = prompt("Booking ID cần hủy: ")) !== null && _q !== void 0 ? _q : "0");
            manager.cancelBooking(bid);
            break;
        }
        case 5: {
            const ori = ((_r = prompt("Điểm đi: ")) !== null && _r !== void 0 ? _r : "").trim();
            const des = ((_s = prompt("Điểm đến: ")) !== null && _s !== void 0 ? _s : "").trim();
            manager.listAvailableFlights(ori, des);
            break;
        }
        case 6: {
            const pid = Number((_t = prompt("Passenger ID: ")) !== null && _t !== void 0 ? _t : "0");
            manager.listBookingsByPassenger(pid);
            break;
        }
        case 7: {
            const total = manager.calculateTotalRevenue();
            console.log(`Tổng doanh thu: ${total.toLocaleString()} VND`);
            break;
        }
        case 8: {
            manager.countFlightsByType();
            break;
        }
        case 9: {
            const fnum = ((_u = prompt("Flight number: ")) !== null && _u !== void 0 ? _u : "").trim();
            const newTimeStr = ((_v = prompt("Giờ mới (YYYY-MM-DD HH:MM): ")) !== null && _v !== void 0 ? _v : "").trim();
            const newTime = new Date(newTimeStr.replace(" ", "T"));
            manager.updateFlightTime(fnum, newTime);
            break;
        }
        case 10: {
            const fnum = ((_w = prompt("Flight number: ")) !== null && _w !== void 0 ? _w : "").trim();
            manager.getFlightPassengerList(fnum);
            break;
        }
        case 11:
            console.log("Thoát chương trình.");
            break;
        default:
            console.log("Lựa chọn không hợp lệ.");
    }
} while (choice !== 11);
