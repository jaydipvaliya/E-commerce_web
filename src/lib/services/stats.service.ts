import { connectToDatabase } from "@/lib/mongodb";
import { getDashboardDateRanges } from "@/lib/date-ranges";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const ranges = getDashboardDateRanges();

  const sevenDaysAgo = new Date(ranges.todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    orderStatusCounts,
    revenueFacet,
    dailyRevenueRows,
    recentOrderDocs,
    lowStockDocs,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntry.aggregate<{
      today: { total: number }[];
      yesterday: { total: number }[];
      thisWeek: { total: number }[];
      lastWeek: { total: number }[];
      thisMonth: { total: number }[];
      allTime: { total: number }[];
    }>([
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: ranges.todayStart, $lte: ranges.now } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            { $match: { createdAt: { $gte: ranges.yesterdayStart, $lt: ranges.todayStart } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            { $match: { createdAt: { $gte: ranges.thisWeekStart, $lte: ranges.now } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            { $match: { createdAt: { $gte: ranges.lastWeekStart, $lt: ranges.thisWeekStart } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisMonth: [
            { $match: { createdAt: { $gte: ranges.thisMonthStart, $lte: ranges.now } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          allTime: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo, $lte: ranges.now } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(8).populate("user", "name email").lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const countMap = new Map(orderStatusCounts.map((s) => [s._id, s.count]));
  const totalOrders = Array.from(countMap.values()).reduce((a, b) => a + b, 0);

  const ordersSummary = {
    total: totalOrders,
    pending: countMap.get("PENDING") ?? 0,
    inProgress: (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0),
    delivered: countMap.get("DELIVERED") ?? 0,
    cancelledOrRejected: (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0),
    returnRequested: countMap.get("RETURN_REQUESTED") ?? 0,
  };

  const facet = revenueFacet[0];
  const revenueSummary = {
    today: facet?.today[0]?.total ?? 0,
    yesterday: facet?.yesterday[0]?.total ?? 0,
    thisWeek: facet?.thisWeek[0]?.total ?? 0,
    lastWeek: facet?.lastWeek[0]?.total ?? 0,
    thisMonth: facet?.thisMonth[0]?.total ?? 0,
    allTime: facet?.allTime[0]?.total ?? 0,
  };

  const dailyMap = new Map(dailyRevenueRows.map((r) => [r._id, r.amount]));
  const last7Days: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(ranges.todayStart);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    last7Days.push({ date: key, amount: dailyMap.get(key) ?? 0 });
  }

  return {
    ordersSummary,
    revenueSummary,
    last7Days,
    recentOrders: recentOrderDocs.map((o) => serializeOrder(o as unknown as Record<string, unknown>)),
    lowStockProducts: lowStockDocs.map((p) => serializeProduct(p)),
    totalProducts,
    totalCustomers,
  };
}
