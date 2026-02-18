<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\GlassInventory;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function index()
    {
        // 1. Sales & Orders Today
        $today = Carbon::today();
        $yesterday = Carbon::yesterday();

        $totalSalesToday = Sale::whereDate('created_at', $today)->sum('total_amount');
        $ordersCountToday = Sale::whereDate('created_at', $today)->count();
        
        // 2. Comparison with Yesterday
        $totalSalesYesterday = Sale::whereDate('created_at', $yesterday)->sum('total_amount');
        $ordersCountYesterday = Sale::whereDate('created_at', $yesterday)->count();

        $salesGrowthPercent = 0;
        if ($totalSalesYesterday > 0) {
            $salesGrowthPercent = (($totalSalesToday - $totalSalesYesterday) / $totalSalesYesterday) * 100;
        }

        // 3. Purchases This Month
        $startOfMonth = Carbon::now()->startOfMonth();
        $endOfMonth = Carbon::now()->endOfMonth();
        
        $totalPurchasesMonth = Purchase::whereBetween('created_at', [$startOfMonth, $endOfMonth])->sum('total_amount');
        $purchasesCountMonth = Purchase::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();

        // 4. Walk-in Orders This Month
        $walkInCountMonth = Sale::whereBetween('created_at', [$startOfMonth, $endOfMonth])
            ->whereNull('customer_id')
            ->count();
        
        // 5. Recent Sales
        $recentSales = Sale::with('customer')->latest()->limit(5)->get();

        // 6. Low Stock (Products & Glass)
        $lowStockProducts = Product::where('stock', '<=', 10)->limit(5)->get(['name', 'stock']);
        $lowStockGlass = GlassInventory::with('glassStockType')
            ->where('status', 'in_stock')
            ->where('current_sq_ft', '<=', 20)
            ->limit(5)->get();

        $mergedLowStockItems = array_merge(
            $lowStockProducts->map(fn($p) => ['name' => $p->name, 'stock' => $p->stock . ' units', 'type' => 'Product'])->all(),
            $lowStockGlass->map(fn($g) => ['name' => $g->glassStockType->name, 'stock' => round($g->current_sq_ft, 2) . ' sq.ft', 'type' => 'Glass'])->all()
        );

        // 7. Top Selling Products (By Quantity)
        $topProducts = \App\Models\SaleItem::whereNotNull('product_id')
            ->select('product_id', \Illuminate\Support\Facades\DB::raw('sum(quantity) as total_qty'))
            ->with('product:id,name')
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'name' => $item->product->name,
                    'value' => (int) $item->total_qty . ' units',
                ];
            });

        // 8. Top Selling Glass (By Sq Ft)
        $topGlass = \App\Models\SaleItem::whereNotNull('inventory_id')
            ->join('glass_inventory', 'sale_items.inventory_id', '=', 'glass_inventory.id')
            ->join('glass_stock_types', 'glass_inventory.glass_stock_type_id', '=', 'glass_stock_types.id')
            ->select('glass_stock_types.name', \Illuminate\Support\Facades\DB::raw('round(sum(coalesce(sale_items.sq_ft_sold, 0)), 2) as total_sq_ft'))
            ->groupBy('glass_stock_types.name')
            ->orderByDesc('total_sq_ft')
            ->limit(5)
            ->get()
             ->map(function ($item) {
                return [
                    'name' => $item->name,
                    'value' => $item->total_sq_ft . ' sq.ft',
                ];
            });


        // 9. Money Flow (Last 7 Days)
        $moneyFlow = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            
            $sales = Sale::whereDate('created_at', $date)->sum('total_amount');
            $purchases = Purchase::whereDate('created_at', $date)->sum('total_amount');
            
            $moneyFlow[] = [
                'name' => $date->format('D'), // Mon, Tue
                'sales' => (float) $sales,
                'purchases' => (float) $purchases,
            ];
        }

        return Inertia::render('dashboard', [
            'totalSalesToday' => (float) $totalSalesToday,
            'ordersCountToday' => $ordersCountToday,
            'salesGrowthPercent' => round($salesGrowthPercent, 1),
            
            'totalPurchasesMonth' => (float) $totalPurchasesMonth,
            'purchasesCountMonth' => $purchasesCountMonth,
            
            'walkInCountMonth' => $walkInCountMonth,
            'recentSales' => $recentSales,
            'lowStockItems' => $mergedLowStockItems,
            
            'topProducts' => $topProducts,
            'topGlass' => $topGlass,
            'moneyFlow' => $moneyFlow,
        ]);
    }
}