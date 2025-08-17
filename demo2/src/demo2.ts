const USD_TO_VND = 25000; 
class Passenger {
  constructor(
    public passengerId: number,
    public name: string,
    public passportNumber: string
  ) {}
  getDetails(): string {
    return `PassengerID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`;
  }
}
abstract class Flight {
  constructor(
    public flightNumber: string, 
    public origin: string,
    public destination: string,
    public departureTime: Date,
    public capacity: number,
    public bookedSeats: number,
    public baseFareVND: number
  ) {}
  bookSeat(): boolean {
    if (this.isFull()) return false;
    this.bookedSeats += 1;
    return true;
  }
  bookSeats(n: number): boolean {
    if (this.bookedSeats + n > this.capacity) return false;
    this.bookedSeats += n;
    return true;
  }

  isFull(): boolean {
    return this.bookedSeats >= this.capacity;
  }
  abstract calculateBaggageFee(weightKg: number): number; 
  abstract getType(): "Domestic" | "International";
  getInfo(): string {
    return `[${this.getType()}] ${this.flightNumber} ${this.origin}→${this.destination} | ` +
           `Departs: ${this.departureTime.toLocaleString()} | Seats: ${this.bookedSeats}/${this.capacity} | ` +
           `Fare: ${this.baseFareVND.toLocaleString()} VND`;
  }
}
class DomesticFlight extends Flight {
  calculateBaggageFee(weightKg: number): number {
    return 50000 * weightKg;
  }
  getType(): "Domestic" { return "Domestic"; }
}

class InternationalFlight extends Flight {
  calculateBaggageFee(weightKg: number): number {
    return 10 * USD_TO_VND * weightKg;
  }
  getType(): "International" { return "International"; }
}
class Booking {
  constructor(
    public bookingId: number,
    public passenger: Passenger,
    public flight: Flight,
    public numberOfTickets: number,
    public totalCost: number,           
    public baggageWeightKg: number = 0 
  ) {}

  getBookingDetails(): string {
    return `BookingID: ${this.bookingId} | Passenger: ${this.passenger.name} | Flight: ${this.flight.flightNumber} | ` +
           `Tickets: ${this.numberOfTickets} | Baggage: ${this.baggageWeightKg} kg | ` +
           `Total: ${this.totalCost.toLocaleString()} VND`;
  }
}
class GenericRepository<T> {
  private items: T[] = [];
  add(item: T): void { this.items.push(item); }
  getAll(): T[] { return this.items; }
  find(predicate: (item: T) => boolean): T | undefined {
    return this.items.find(predicate);
  }
  findIndex(predicate: (item: T) => boolean): number {
    return this.items.findIndex(predicate);
  }
  remove(predicate: (item: T) => boolean): void {
    this.items = this.items.filter(i => !predicate(i));
  }
}
class AirlineManager {
  private flightRepo = new GenericRepository<Flight>();
  private passengerRepo = new GenericRepository<Passenger>();
  private bookingRepo = new GenericRepository<Booking>();
  private nextPassengerId = 1;
  private nextBookingId = 1;
  addFlight(flight: Flight): void {
    const existed = this.flightRepo.find(f => f.flightNumber === flight.flightNumber);
    if (existed) {
      console.log("Flight number already exists.");
      return;
    }
    this.flightRepo.add(flight);
    console.log("Flight added.");
  }
  addPassenger(name: string, passportNumber: string): Passenger {
    const p = new Passenger(this.nextPassengerId++, name, passportNumber);
    this.passengerRepo.add(p);
    console.log("Passenger added.");
    return p;
  }
  createBooking(passengerId: number, flightNumber: string, numberOfTickets: number, baggageWeightKg: number = 0): Booking | null {
    const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
    if (!passenger) { console.log("Passenger not found."); return null; }

    const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
    if (!flight) { console.log("Flight not found."); return null; }

    if (!flight.bookSeats(numberOfTickets)) { console.log("Not enough seats."); return null; }

    const ticketCost = numberOfTickets * flight.baseFareVND;
    const baggageFee = flight.calculateBaggageFee(baggageWeightKg);
    const total = ticketCost + baggageFee;

    const booking = new Booking(this.nextBookingId++, passenger, flight, numberOfTickets, total, baggageWeightKg);
    this.bookingRepo.add(booking);
    console.log("✅ Booking created.");
    return booking;
  }
  cancelBooking(bookingId: number): void {
    const idx = this.bookingRepo.findIndex(b => b.bookingId === bookingId);
    if (idx === -1) { console.log("Booking not found."); return; }
    const booking = this.bookingRepo.getAll()[idx];
    booking.flight.bookedSeats = Math.max(0, booking.flight.bookedSeats - booking.numberOfTickets);
    this.bookingRepo.remove(b => b.bookingId === bookingId);
    console.log(" Booking canceled.");
  }
  listAvailableFlights(origin: string, destination: string): void {
    const flights = this.flightRepo
      .getAll()
      .filter(f => f.origin.toLowerCase() === origin.toLowerCase()
                && f.destination.toLowerCase() === destination.toLowerCase()
                && !f.isFull());
    if (flights.length === 0) console.log("Không có chuyến phù hợp.");
    flights.forEach(f => console.log(f.getInfo()));
  }
  listBookingsByPassenger(passengerId: number): void {
    const bookings = this.bookingRepo.getAll().filter(b => b.passenger.passengerId === passengerId);
    if (bookings.length === 0) { console.log("Chưa có giao dịch."); return; }
    bookings.forEach(b => console.log(b.getBookingDetails()));
  }
  calculateTotalRevenue(): number {
    const total = this.bookingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0);
    return total;
  }
  countFlightsByType(): void {
    const count = this.flightRepo.getAll().reduce((acc, f) => {
      const key = f.getType();
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    console.log("📊 Flights by type:", count);
  }
  updateFlightTime(flightNumber: string, newDepartureTime: Date): void {
    const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
    if (!flight) { console.log("❌ Flight not found."); return; }
    flight.departureTime = newDepartureTime;
    console.log("✅ Departure time updated:", flight.getInfo());
  }
  getFlightPassengerList(flightNumber: string): void {
    const bookings = this.bookingRepo.getAll().filter(b => b.flight.flightNumber === flightNumber);
    if (bookings.length === 0) { console.log("Chưa có hành khách."); return; }
    const mapCount = new Map<number, { passenger: Passenger; tickets: number }>();
    bookings.forEach(b => {
      const cur = mapCount.get(b.passenger.passengerId);
      if (cur) cur.tickets += b.numberOfTickets;
      else mapCount.set(b.passenger.passengerId, { passenger: b.passenger, tickets: b.numberOfTickets });
    });
    const list = Array.from(mapCount.values()).map(x => `${x.passenger.name} - ${x.tickets} vé`);
    console.log(`👥 Passenger list for flight ${flightNumber}:`);
    list.forEach(s => console.log(" - " + s));
  }
  getAllFlights(): Flight[] { return this.flightRepo.getAll(); }
  getAllPassengers(): Passenger[] { return this.passengerRepo.getAll(); }
  getAllBookings(): Booking[] { return this.bookingRepo.getAll(); }
}
const manager = new AirlineManager();
let choice: number;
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

  choice = Number(prompt("Nhập lựa chọn (1-11): ") ?? "11");
  switch (choice) {
    case 1: {
      const name = (prompt("Tên hành khách: ") ?? "").trim();
      const passport = (prompt("Số hộ chiếu: ") ?? "").trim();
      manager.addPassenger(name, passport);
      break;
    }
    case 2: {
      const type = (prompt("Loại (1-Nội địa, 2-Quốc tế): ") ?? "").trim();
      const flightNumber = (prompt("Số hiệu chuyến bay (duy nhất): ") ?? "").trim();
      const origin = (prompt("Nơi đi: ") ?? "").trim();
      const destination = (prompt("Nơi đến: ") ?? "").trim();
      const depStr = (prompt("Thời gian khởi hành (YYYY-MM-DD HH:MM): ") ?? "").trim();
      const capacity = Number(prompt("Sức chứa (số ghế): ") ?? "0");
      const baseFare = Number(prompt("Giá vé cơ bản (VND/ghế): ") ?? "0");
      const dep = new Date(depStr.replace(" ", "T"));
      let flight: Flight;
      if (type === "1") {
        flight = new DomesticFlight(flightNumber, origin, destination, dep, capacity, 0, baseFare);
      } else {
        flight = new InternationalFlight(flightNumber, origin, destination, dep, capacity, 0, baseFare);
      }
      manager.addFlight(flight);
      break;
    }
    case 3: {
      const pid = Number(prompt("Passenger ID: ") ?? "0");
      const fnum = (prompt("Flight number: ") ?? "").trim();
      const tickets = Number(prompt("Số vé: ") ?? "0");
      const baggage = Number(prompt("Tổng kg hành lý (cả booking): ") ?? "0");
      const booking = manager.createBooking(pid, fnum, tickets, baggage);
      if (booking) console.log(booking.getBookingDetails());
      break;
    }
    case 4: {
      const bid = Number(prompt("Booking ID cần hủy: ") ?? "0");
      manager.cancelBooking(bid);
      break;
    }
    case 5: {
      const ori = (prompt("Điểm đi: ") ?? "").trim();
      const des = (prompt("Điểm đến: ") ?? "").trim();
      manager.listAvailableFlights(ori, des);
      break;
    }
    case 6: {
      const pid = Number(prompt("Passenger ID: ") ?? "0");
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
      const fnum = (prompt("Flight number: ") ?? "").trim();
      const newTimeStr = (prompt("Giờ mới (YYYY-MM-DD HH:MM): ") ?? "").trim();
      const newTime = new Date(newTimeStr.replace(" ", "T"));
      manager.updateFlightTime(fnum, newTime);
      break;
    }
    case 10: {
      const fnum = (prompt("Flight number: ") ?? "").trim();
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
