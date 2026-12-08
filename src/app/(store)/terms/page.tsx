export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Terms &amp; Conditions</h1>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600">
        <p>
          <strong>Orders &amp; Pricing:</strong> All orders are fulfilled on a Cash on Delivery (COD) basis. Final prices and stock availability are validated on the server at checkout.
        </p>
        <p>
          <strong>Cancellations:</strong> Orders may be cancelled before they are shipped (while in Pending or Confirmed status).
        </p>
        <p>
          <strong>Returns:</strong> Delivered orders are eligible for a return request within 7 days of delivery from your order details page.
        </p>
      </div>
    </div>
  );
}
