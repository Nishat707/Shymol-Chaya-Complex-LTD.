type Amount = number | { toString(): string };

export type ResidentChargeSummary = {
  month: string;
  amount: Amount;
  waived: Amount;
  allocations: readonly { amount: Amount }[];
};

export type ResidentExpenseSummary = {
  expenseDate: string;
  amount: Amount;
};

export function residentDashboardMetrics(
  charges: readonly ResidentChargeSummary[],
  expenses: readonly ResidentExpenseSummary[],
  currentMonth: string,
) {
  const serviceChargesToDate = charges.reduce(
    (sum, charge) =>
      sum + Number(charge.amount.toString()) - Number(charge.waived.toString()),
    0,
  );
  const currentMonthServiceCharge = charges
    .filter((charge) => charge.month === currentMonth)
    .reduce(
      (sum, charge) =>
        sum + Number(charge.amount.toString()) - Number(charge.waived.toString()),
      0,
    );
  const expensesToDate = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount.toString()),
    0,
  );
  const currentMonthExpenses = expenses
    .filter((expense) => expense.expenseDate.startsWith(`${currentMonth}-`))
    .reduce((sum, expense) => sum + Number(expense.amount.toString()), 0);

  return {
    serviceChargesToDate,
    currentMonthServiceCharge,
    expensesToDate,
    currentMonthExpenses,
  };
}

export function residentFinancialMetrics(
  charges: readonly ResidentChargeSummary[],
  totalPaid: Amount,
  currentMonth: string,
  hasPayment: boolean,
) {
  const currentCharge = charges.find((charge) => charge.month === currentMonth);
  const outstanding = charges.reduce(
    (sum, charge) =>
      sum +
      Number(charge.amount.toString()) -
      Number(charge.waived.toString()) -
      charge.allocations.reduce((paid, allocation) => paid + Number(allocation.amount.toString()), 0),
    0,
  );

  return {
    currentCharge: currentCharge
      ? Number(currentCharge.amount.toString()) - Number(currentCharge.waived.toString())
      : 0,
    outstanding: Math.max(0, outstanding),
    totalPaid: Number(totalPaid.toString()),
    latestPaymentStatus: hasPayment ? "Recorded" : "No payment",
  };
}
