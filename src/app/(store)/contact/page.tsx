export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="text-slate-600">
        Have questions about an order, delivery status, or return request? Reach our support desk below.
      </p>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700">
        <p><strong>Email:</strong> support@shopkart.example.com</p>
        <p><strong>Phone:</strong> +91 98765 43210</p>
        <p><strong>Support Hours:</strong> Monday – Saturday, 9:00 AM to 6:00 PM IST</p>
      </div>
    </div>
  );
}
