-- One unit of some currencies is worth so little (1 VND = 0.0000385 USD) that eight decimals lose cents on a real price.
ALTER TABLE "Expense" ALTER COLUMN "fxRate" SET DATA TYPE DECIMAL(24,12);
