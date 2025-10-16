const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

class FinancialService {
    async getSales(userId, startDate, endDate) {
        try {
            let query = supabase
                .from('sales')
                .select('*')
                .eq('owner_id', userId);

            if (startDate) {
                query = query.gte('sale_date', startDate);
            }

            if (endDate) {
                query = query.lte('sale_date', endDate);
            }

            const { data, error } = await query.order('sale_date', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                sales: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch sales: ${error.message}`);
        }
    }

    async addSale(saleData, userId) {
        try {
            const { data, error } = await supabase
                .from('sales')
                .insert({
                    ...saleData,
                    owner_id: userId
                })
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                sale: data
            };
        } catch (error) {
            throw new Error(`Failed to add sale: ${error.message}`);
        }
    }

    async getExpenses(userId, startDate, endDate) {
        try {
            let query = supabase
                .from('expenses')
                .select('*')
                .eq('owner_id', userId);

            if (startDate) {
                query = query.gte('expense_date', startDate);
            }

            if (endDate) {
                query = query.lte('expense_date', endDate);
            }

            const { data, error } = await query.order('expense_date', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                expenses: data
            };
        } catch (error) {
            throw new Error(`Failed to fetch expenses: ${error.message}`);
        }
    }

    async addExpense(expenseData, userId) {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .insert({
                    ...expenseData,
                    owner_id: userId
                })
                .select()
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                expense: data
            };
        } catch (error) {
            throw new Error(`Failed to add expense: ${error.message}`);
        }
    }

    async getProfitLossReport(userId, startDate, endDate) {
        try {
            // Get sales data
            const { data: sales, error: salesError } = await supabase
                .from('sales')
                .select('total_amount, sale_date')
                .eq('owner_id', userId)
                .gte('sale_date', startDate)
                .lte('sale_date', endDate);

            if (salesError) {
                throw new Error(salesError.message);
            }

            // Get expenses data
            const { data: expenses, error: expensesError } = await supabase
                .from('expenses')
                .select('amount, expense_date')
                .eq('owner_id', userId)
                .gte('expense_date', startDate)
                .lte('expense_date', endDate);

            if (expensesError) {
                throw new Error(expensesError.message);
            }

            // Calculate totals
            const totalIncome = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0);
            const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
            const profit = totalIncome - totalExpenses;

            return {
                success: true,
                report: {
                    totalIncome,
                    totalExpenses,
                    profit,
                    salesCount: sales.length,
                    expensesCount: expenses.length,
                    period: { startDate, endDate }
                }
            };
        } catch (error) {
            throw new Error(`Failed to generate profit & loss report: ${error.message}`);
        }
    }

    async exportSalesCSV(userId, startDate, endDate) {
        try {
            const { data: sales, error } = await supabase
                .from('sales')
                .select(`
                    *,
                    customers (name)
                `)
                .eq('owner_id', userId)
                .gte('sale_date', startDate)
                .lte('sale_date', endDate)
                .order('sale_date', { ascending: false });

            if (error) {
                throw new Error(error.message);
            }

            // Convert to CSV format
            const headers = ['Date', 'Product Type', 'Quantity', 'Unit Price', 'Total Amount', 'Customer', 'Payment Status'];
            const csvData = sales.map(sale => [
                sale.sale_date,
                sale.product_type,
                sale.quantity || '',
                sale.unit_price,
                sale.total_amount,
                sale.customers?.name || '',
                sale.payment_status
            ]);

            return {
                success: true,
                csvData: [headers, ...csvData]
            };
        } catch (error) {
            throw new Error(`Failed to export sales data: ${error.message}`);
        }
    }
}

module.exports = FinancialService;
