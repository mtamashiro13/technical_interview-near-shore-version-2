import { roundToCents } from "../utils/currency.utils";

export type MonthlyRentRecord = {
    vacancy: boolean,
    rentAmount: number,
    rentDueDate: Date
}

export type MonthlyRentRecords = Array<MonthlyRentRecord>;

const daysInProrateMonth = 30; 

/**
 * Determines the vacancy, rent amount and due date for each month in a given time window
 * 
 * @param baseMonthlyRent : The base or starting monthly rent for unit (Number)
 * @param leaseStartDate : The date that the tenant's lease starts (Date)
 * @param windowStartDate : The first date of the given time window (Date)
 * @param windowEndDate : The last date of the given time window (Date)
 * @param dayOfMonthRentDue : The day of each month on which rent is due (Number)
 * @param rentRateChangeFrequency : The frequency in months the rent is changed (Number)
 * @param rentChangeRate : The rate to increase or decrease rent, input as decimal (not %), positive for increase, negative for decrease (Number),
 * @returns Array<MonthlyRentRecord>;
 */
export function calculateMonthlyRent(baseMonthlyRent: number, leaseStartDate: Date, windowStartDate: Date, 
    windowEndDate: Date, dayOfMonthRentDue: number, rentRateChangeFrequency: number, rentChangeRate: number) {

    const monthlyRentRecords : MonthlyRentRecords = [];
    
    let rentDueDate = getFirstPaymentDateInWindow(leaseStartDate, windowStartDate, dayOfMonthRentDue);
    let currentRent = baseMonthlyRent;
    let nextRentChangeDate = new Date(windowStartDate.getFullYear(), windowStartDate.getMonth() + rentRateChangeFrequency, 1);

    while (rentDueDate <= windowEndDate) {
        while (rentRateChangeFrequency > 0 && rentDueDate >= nextRentChangeDate) {

            const isRentedOnChangedDate = leaseStartDate < nextRentChangeDate;
            const canIncreaseRent = rentChangeRate > 0 && isRentedOnChangedDate;
            const canDecreaseRent = rentChangeRate < 0 && !isRentedOnChangedDate;
            if (canIncreaseRent || canDecreaseRent) {
                currentRent = calculateNewMonthlyRent(currentRent, rentChangeRate);
            }

            nextRentChangeDate = new Date(nextRentChangeDate.getFullYear(), nextRentChangeDate.getMonth() + rentRateChangeFrequency, 1);
        }

        const isLeaseStart = rentDueDate.getTime() === leaseStartDate.getTime();
        const proration = isLeaseStart ? calculateProrationFactor(leaseStartDate, dayOfMonthRentDue) : 1;
        monthlyRentRecords.push({
            vacancy: rentDueDate < leaseStartDate,
            rentAmount: roundToCents(currentRent * proration),
            rentDueDate: new Date(rentDueDate),
        });

        rentDueDate = getNextPaymentDate(rentDueDate, leaseStartDate, dayOfMonthRentDue);
    }

    return monthlyRentRecords;    
}

/**
 * Calculates the new monthly rent
 * 
 * @param baseMonthlyRent : the base amount of rent
 * @param rentChangeRate : the rate that rent my increase or decrease (positive for increase, negative for decrease)
 * @returns number
 * 
 */
function calculateNewMonthlyRent(baseMonthlyRent: number, rentChangeRate: number) {
    return baseMonthlyRent * (1 + rentChangeRate);
}

/**
 * Determines if the year is a leap year
 * Not used because the functions created work without this method
 * 
 * @param year 
 * @returns boolean
 * 
 */
function isLeapYear(year: number) {
    return (year % 4 == 0 && year % 100 != 0);
}


/**
 * Returns the due date for a month and adjusts months with fewer days than the due date
 * 
 * @param year 
 * @param month 
 * @param dayOfMonthRentDue 
 * @returns dueDate
 */
function getDueDate(year: number, month: number, dayOfMonthRentDue: number) {
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(dayOfMonthRentDue, lastDayOfMonth));
}

/**
 * Returns due date in the month after the given date
 * 
 * @param date 
 * @param dayOfMonthRentDue 
 * @returns dueDate
 */
function getNextMonthDueDate(date: Date, dayOfMonthRentDue: number) {
    const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return getDueDate(nextMonth.getFullYear(), nextMonth.getMonth(), dayOfMonthRentDue);
}

/**
 * Returns the first regular due date after the lease starts
 * @oaram leaseStartDate
 * @param dayOfMonthRentDue
 * @returns dueDate
 */
function getFirstRegularDueDate(leaseStartDate: Date, dayOfMonthRentDue: number) {
    const dueDateInLeaseMonth = getDueDate(leaseStartDate.getFullYear(), leaseStartDate.getMonth(), dayOfMonthRentDue);
    return dueDateInLeaseMonth > leaseStartDate
        ? dueDateInLeaseMonth
        : getNextMonthDueDate(leaseStartDate, dayOfMonthRentDue);
}

/**
 * Returns the share of the monthly rent owed for the first payment
 * @param leaseStartDate
 * @param dayOfMonthRentDue
 * @returns prorationFactor
 */
function calculateProrationFactor(leaseStartDate: Date, dayOfMonthRentDue: number) {
    const leaseDay = leaseStartDate.getDate();
    const dueDay = getDueDate(leaseStartDate.getFullYear(), leaseStartDate.getMonth(), dayOfMonthRentDue).getDate();

    if (leaseDay < dueDay) {
        return (dueDay - leaseDay) / daysInProrateMonth;
    }
    if (leaseDay > dueDay) {
        return 1 - (leaseDay - dueDay) / daysInProrateMonth;
    }
    return 1;
}

/**
 * Returns the first payment date inside the window
 * @param leaseStartDate
 * @param windowStartDate
 * @param dayOfMonthRentDue
 * @returns firstPaymentDateInWindow
 */
function getFirstPaymentDateInWindow(leaseStartDate: Date, windowStartDate: Date, dayOfMonthRentDue: number) {
    const dueDateInWindowMonth = getDueDate(windowStartDate.getFullYear(), windowStartDate.getMonth(), dayOfMonthRentDue);
    const firstRegularDueDate = dueDateInWindowMonth >= windowStartDate
        ? dueDateInWindowMonth
        : getNextMonthDueDate(windowStartDate, dayOfMonthRentDue);

    const isLeaseStartingFirst = leaseStartDate >= windowStartDate && leaseStartDate < firstRegularDueDate;
    return isLeaseStartingFirst ? new Date(leaseStartDate) : firstRegularDueDate;
}

/**
 * Returns the payment date after the given one
 * @param currentDueDate
 * @param leaseStartDate
 * @param dayOfMonthRentDue
 * @returns nextPaymentDate
 */
function getNextPaymentDate(currentDueDate: Date, leaseStartDate: Date, dayOfMonthRentDue: number) {
    if (currentDueDate.getTime() === leaseStartDate.getTime()) {
        return getFirstRegularDueDate(leaseStartDate, dayOfMonthRentDue);
    }

    const nextRegularDueDate = getNextMonthDueDate(currentDueDate, dayOfMonthRentDue);
    const isLeaseStartingNext = currentDueDate < leaseStartDate && leaseStartDate < nextRegularDueDate;
    return isLeaseStartingNext ? new Date(leaseStartDate) : nextRegularDueDate;
}