"use client";

import { useEffect, useState } from "react";
import { formatDate, formatPrice } from "@/lib/format";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  totalCents: number;
  itemCount: number;
  isGuest: boolean;
  createdAt: string;
}

const PAGE_SIZE = 10;

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/orders?page=${page}&pageSize=${PAGE_SIZE}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((data) => {
        setOrders(data.orders ?? []);
        setPage(Number(data.page ?? 1));
        setTotalPages(Number(data.totalPages ?? 1));
        setTotalCount(Number(data.totalCount ?? 0));
      })
      .finally(() => setLoading(false));
  }, [page]);

  function statusBadgeClass(status: string): string {
    if (status === "DELIVERED") return "badge badge-success";
    if (status === "SHIPPED") return "badge badge-neutral";
    if (status === "PROCESSING") return "badge badge-warning";
    return "badge badge-success";
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">
            Showing {orders.length} of {totalCount} orders ({PAGE_SIZE} per page).
          </p>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="table" data-testid="orders-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Items</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="muted">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="muted">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    data-testid={`orders-row-${order.orderNumber}`}
                  >
                    <td>
                      <strong>{order.orderNumber}</strong>
                    </td>
                    <td>
                      <div>{order.customerName}</div>
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {order.customerEmail}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {order.isGuest ? "Guest" : "Member"}
                      </span>
                    </td>
                    <td>{order.itemCount}</td>
                    <td>
                      <span className={statusBadgeClass(order.status)}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <strong>{formatPrice(order.totalCents)}</strong>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button
            type="button"
            className="btn btn-sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            data-testid="orders-prev-button"
          >
            ← Prev
          </button>

          <span
            className="muted"
            style={{ fontSize: "0.9rem", fontWeight: 500 }}
            data-testid="orders-page-indicator"
          >
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            className="btn btn-sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            data-testid="orders-next-button"
          >
            Next →
          </button>
        </div>
      </div>
    </main>
  );
}
