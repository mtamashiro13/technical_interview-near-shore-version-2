import { calculateMonthlyRent, MonthlyRentRecord, MonthlyRentRecords } from "../../src/StorageRent/StorageRent";

describe("calculateMonthlyRent function", () => {
    const defaultRentData = {
        baseMonthlyRent: 100.00,
        leaseStartDate: new Date("2023-01-01T00:00:00"),
        windowStartDate: new Date("2023-01-01T00:00:00"),
        windowEndDate: new Date("2023-01-31T00:00:00"),
        dayOfMonthRentDue: 1,
        rentRateChangeFrequency: 1,
        rentChangeRate: 0,
    };

    function calculate(overrides: Partial<typeof defaultRentData> = {}): Array<MonthlyRentRecord> {
        const casesData = { ...defaultRentData, ...overrides };
        return calculateMonthlyRent(casesData.baseMonthlyRent, casesData.leaseStartDate, casesData.windowStartDate,
            casesData.windowEndDate, casesData.dayOfMonthRentDue, casesData.rentRateChangeFrequency, casesData.rentChangeRate);
    }

    it("returns due dates when the lease started before the window", () => {
        const result = calculate({ 
            leaseStartDate: new Date("2023-01-01T00:00:00"),
            windowStartDate: new Date("2023-03-01T00:00:00"),
            windowEndDate: new Date("2023-04-30T00:00:00"),
        });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-04-01T00:00:00") },
        ]);
    });

    it("returns only one record when the window has one due date", () => {
        const result = calculate();

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") }
        ]);
    });

    it("returns multiple full-rent records when the window has multiple due dates", () => {
        const result = calculate({ windowEndDate: new Date("2023-03-31T00:00:00") });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-01T00:00:00") }
        ]);
    });

    it("includes a due date that falls exactly on the window end date", () => {
        const result = calculate({ windowEndDate: new Date("2023-01-01T00:00:00") });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") }
        ]);
    });

    it("moves a day 31 due date to the last day of February in a non-leap year", () => {
        const result = calculate({ 
            leaseStartDate: new Date("2023-01-31T00:00:00"),
            windowStartDate: new Date("2023-01-31T00:00:00"), 
            windowEndDate: new Date("2023-04-30T00:00:00"), 
            dayOfMonthRentDue: 31 
        });
        
        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-01-31T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-28T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-31T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-04-30T00:00:00") }
        ]);
    });
    it("moves a day 31 due date to the last day of February in a leap year", () => {
        const result = calculate({ 
            leaseStartDate: new Date("2024-01-31T00:00:00"),
            windowStartDate: new Date("2024-01-31T00:00:00"), 
            windowEndDate: new Date("2024-04-30T00:00:00"), 
            dayOfMonthRentDue: 31 
        });
        
        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2024-01-31T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2024-02-29T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2024-03-31T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2024-04-30T00:00:00") }
        ]);
    });

    it("should return MonthlyRentRecords validate first payment due date and first month pro-rate when lease start is before monthly due date", () => {
        // for that test, I didn't use the calculate function because I wanted to be explicit about the parameters passed in

        const baseMonthlyRent = 100.00;
        const leaseStartDate = new Date("2023-01-01T00:00:00");
        const windowStartDate = new Date("2023-01-01T00:00:00");
        const windowEndDate = new Date("2023-03-31T00:00:00");
        const dayOfMonthRentDue = 15;
        const rentRateChangeFrequency = 1;
        const rentChangeRate = .1;
    
        const result = calculateMonthlyRent(baseMonthlyRent,
            leaseStartDate, windowStartDate, windowEndDate, 
            dayOfMonthRentDue, rentRateChangeFrequency, rentChangeRate);
    
        let expectedResult = [
            {
                vacancy: false,
                rentAmount: 46.67,
                rentDueDate: new Date("2023-01-01T00:00:00")
            },
            {
                vacancy: false,
                rentAmount: 100,
                rentDueDate: new Date("2023-01-15T00:00:00")
            },
            {
                vacancy: false,
                rentAmount: 110.00, 
                rentDueDate: new Date("2023-02-15T00:00:00")
            },
            {
                vacancy: false,
                rentAmount: 121.00,
                rentDueDate: new Date("2023-03-15T00:00:00")
            }
        ];
    
        expect(result).toEqual(expectedResult);
      });

      it("should return MonthlyRentRecords", () => {
        // for that test, I didn't use the calculate function because I wanted to be explicit about the parameters passed in
        const baseMonthlyRent = 100.00;
        const leaseStartDate = new Date("2023-01-01T00:00:00");
        const windowStartDate = new Date("2023-01-01T00:00:00");
        const windowEndDate = new Date("2023-03-31T00:00:00");
        const dayOfMonthRentDue = 1;
        const rentRateChangeFrequency = 1;
        const rentChangeRate = .1;

        const result = calculateMonthlyRent(baseMonthlyRent,
            leaseStartDate, windowStartDate, windowEndDate, 
            dayOfMonthRentDue, rentRateChangeFrequency, rentChangeRate);

        let expectedResult = [
            {
                vacancy: false,
                rentAmount: 100.00,
                rentDueDate: new Date("2023-01-01T00:00:00")
            },
            {
                vacancy: false,
                rentAmount: 110.00, 
                rentDueDate: new Date("2023-02-01T00:00:00")
            },
            {
                vacancy: false,
                rentAmount: 121.00,
                rentDueDate: new Date("2023-03-01T00:00:00")
            }
        ];

        expect(result).toEqual(expectedResult);
    });

    it("prorates when the lease starts after the monthly due date", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-01-20T00:00:00"),
            windowStartDate: new Date("2023-01-20T00:00:00"),
            windowEndDate: new Date("2023-03-31T00:00:00"),
            dayOfMonthRentDue: 15,
    });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 83.33, rentDueDate: new Date("2023-01-20T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-15T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-15T00:00:00") },
        ]);
    })

    it("prorates using the last day of the month when the due day does not exist in it", () => {
        const result = calculate({
        leaseStartDate: new Date("2023-02-05T00:00:00"),
        windowStartDate: new Date("2023-02-05T00:00:00"),
        windowEndDate: new Date("2023-03-31T00:00:00"),
        dayOfMonthRentDue: 31,
    });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 76.67, rentDueDate: new Date("2023-02-05T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-28T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-31T00:00:00") },
        ]);
    });

    it("due dates before the lease startr as vacant", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-02-01T00:00:00"),
            windowEndDate: new Date("2023-03-31T00:00:00"),
        });

        expect(result).toEqual([
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-01T00:00:00") },
        ]);
    });

    it("should return only vacant when the window ends before the lease starts", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-06-01T00:00:00"),
            windowEndDate: new Date("2023-02-28T00:00:00"),
        });

        expect(result).toEqual([
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") },
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-02-01T00:00:00") },
        ]);
    });

    it("adds prorated lease days, should return one vacant and the next due dates", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-01-20T00:00:00"),
            windowEndDate: new Date("2023-02-28T00:00:00"),
            dayOfMonthRentDue: 15,
        });

        expect(result).toEqual([
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-01-15T00:00:00") },
            { vacancy: false, rentAmount: 83.33, rentDueDate: new Date("2023-01-20T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-02-15T00:00:00") },
        ]);
    });

    it("only increases when is rented", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-03-01T00:00:00"),
            windowEndDate: new Date("2023-04-30T00:00:00"),
            rentChangeRate: 0.1,
        });

        expect(result).toEqual([
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") },
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-02-01T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-01T00:00:00") },
            { vacancy: false, rentAmount: 110, rentDueDate: new Date("2023-04-01T00:00:00") },
        ]);
    });

    it("only decreases when is not rented", () => {
        const result = calculate({
            leaseStartDate: new Date("2023-03-01T00:00:00"),
            windowEndDate: new Date("2023-04-30T00:00:00"),
            rentChangeRate: -0.1,
        });

        expect(result).toEqual([
            { vacancy: true, rentAmount: 100, rentDueDate: new Date("2023-01-01T00:00:00") },
            { vacancy: true, rentAmount: 90, rentDueDate: new Date("2023-02-01T00:00:00") },
            { vacancy: false, rentAmount: 81, rentDueDate: new Date("2023-03-01T00:00:00") },
            { vacancy: false, rentAmount: 81, rentDueDate: new Date("2023-04-01T00:00:00") },
        ]);
    });

    it("changes the rent every 2 months", () => {
        const result = calculate({
            windowStartDate: new Date("2023-03-15T00:00:00"),
            windowEndDate: new Date("2023-07-31T00:00:00"),
            dayOfMonthRentDue: 15,
            rentRateChangeFrequency: 2,
            rentChangeRate: .1,
        });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-03-15T00:00:00") },
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-04-15T00:00:00") },
            { vacancy: false, rentAmount: 110, rentDueDate: new Date("2023-05-15T00:00:00") },
            { vacancy: false, rentAmount: 110, rentDueDate: new Date("2023-06-15T00:00:00") },
            { vacancy: false, rentAmount: 121, rentDueDate: new Date("2023-07-15T00:00:00") },
        ]);
    });
    
    it("starts at the next month due date when the window starts after the due day", () => {
        const result = calculate({
            windowStartDate: new Date("2023-03-15T00:00:00"),
            windowEndDate: new Date("2023-07-31T00:00:00"),
            rentRateChangeFrequency: 2,
            rentChangeRate: .1,
        });

        expect(result).toEqual([
            { vacancy: false, rentAmount: 100, rentDueDate: new Date("2023-04-01T00:00:00") },
            { vacancy: false, rentAmount: 110, rentDueDate: new Date("2023-05-01T00:00:00") },
            { vacancy: false, rentAmount: 110, rentDueDate: new Date("2023-06-01T00:00:00") },
            { vacancy: false, rentAmount: 121, rentDueDate: new Date("2023-07-01T00:00:00") },
        ]);
    });

    

})
