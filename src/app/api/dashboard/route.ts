const callLiveRechargeApi = async (tpin: string) => {
  const res = await fetch('/api/recharge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: dbUserId, // /api/dashboard se aaya user.id
      operatorCode: selectedOp,
      customerNumber: custNumber,
      amount: parseFloat(amount),
      tpin,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || data.message || 'Recharge failed', 'error');
    return;
  }

  showToast(`Success! Order: ${data.orderId} | Ref: ${data.operatorRefId}`);
  // Refresh balance & transactions from /api/dashboard
  await loadDashboardData();
};