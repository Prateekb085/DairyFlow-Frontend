import { useEffect, useState, useRef } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, MenuItem, TextField, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const money = value => Number(value ?? 0).toLocaleString("en-IN", { style: "currency", currency: "INR" });
const errorText = (err, fallback) => err?.response?.data?.message || fallback;
let checkoutPromise;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!checkoutPromise) checkoutPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => window.Razorpay ? resolve() : reject(new Error("Checkout unavailable"));
    script.onerror = () => { script.remove(); reject(new Error("Unable to load checkout")); };
    document.head.appendChild(script);
  }).catch(err => { checkoutPromise = undefined; throw err; });
  return checkoutPromise;
}

export default function Payments() {
  const [farmers, setFarmers] = useState([]);
  const [farmerId, setFarmerId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState("");
  const [history, setHistory] = useState([]);
  const [historyFarmer, setHistoryFarmer] = useState("");
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [farmerError, setFarmerError] = useState("");
  const [farmerLoading, setFarmerLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const valid = Boolean(farmerId && fromDate && toDate && fromDate <= toDate);
  const currentBalance = valid && balance && String(balance.farmerId) === String(farmerId) && balance.fromDate === fromDate && balance.toDate === toDate ? balance : null;

  useEffect(() => {
    let active = true;
    api.get("/farmers").then(({data}) => { if (active) setFarmers(Array.isArray(data) ? data : []); })
      .catch(err => { if (active) setFarmerError(errorText(err, "Unable to load farmers.")); })
      .finally(() => { if (active) setFarmerLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setBalance(null); setBalanceError(""); setBalanceLoading(valid);
    if (valid) api.get(`/payments/farmer/${farmerId}/balance`, { params: { fromDate, toDate } })
      .then(({data}) => { if (active) setBalance(data); })
      .catch(err => { if (active) setBalanceError(errorText(err, "Unable to calculate balance.")); })
      .finally(() => { if (active) setBalanceLoading(false); });
    return () => { active = false; };
  }, [farmerId, fromDate, toDate, valid, refresh]);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true); setHistoryError(""); setHistory([]);
    api.get("/payments/paid-history", { params: historyFarmer ? { farmerId: historyFarmer } : {} })
      .then(({data}) => { if (active) setHistory(Array.isArray(data) ? data : []); })
      .catch(err => { if (active) setHistoryError(errorText(err, "Unable to load paid history.")); })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, [historyFarmer, refresh]);

  async function payDemo() {
    if (busyRef.current || balanceLoading || !currentBalance || Number(currentBalance.pendingBalance) <= 0 || Number(currentBalance.paidAmount) > 0) return;
    busyRef.current = true; setBusy(true); setError(""); setMessage("");
    let verifying = false;
    const finish = () => { busyRef.current = false; setBusy(false); };
    try {
      await loadCheckout();
      const {data: order} = await api.post(`/razorpay/farmer-demo/${farmerId}`, null, { params: { fromDate, toDate } });
      if (!order.keyId?.startsWith("rzp_test_") || !order.orderId || order.currency !== "INR" || Number(order.amount) <= 0) throw new Error("Invalid test order");
      if (Number(order.amount) !== Math.round(Number(currentBalance.pendingBalance) * 100)) {
        setRefresh(n => n + 1); throw new Error("Balance changed. Please review and retry.");
      }
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: "DairyFlow", description: "Farmer payment demonstration only", theme: { color: "#1976d2" },
        handler: async response => {
          verifying = true;
          try {
            await api.post("/razorpay/verify-farmer-demo", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setBalance(null); setBalanceLoading(true); setHistoryFarmer("");
            setError(""); setMessage("Payment recorded successfully in Test Mode. Simulated balance updated; no real money transferred.");
            setRefresh(n => n + 1);
          } catch (err) { setError(errorText(err, "Demo verification failed.")); }
          finally { finish(); }
        },
        modal: { ondismiss: () => { if (!verifying) finish(); } },
      });
      checkout.on("payment.failed", () => { setError("Demo payment failed. Retry in checkout or close it."); });
      checkout.open();
    } catch (err) { setError(errorText(err, err.message || "Unable to start demo checkout.")); finish(); }
  }

  return (
    <DashboardLayout>
      <Box sx={{ p: { xs: 1, md: 3 }, display: "grid", gap: 3 }}>
        <Box><Typography variant="h4" fontWeight={700}>Farmer Payments</Typography><Typography color="text.secondary">Manage milk collection balances and view paid transactions.</Typography></Box>
        {farmerError && <Alert severity="error">{farmerError}</Alert>}
        {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
        {message && <Alert severity="success" onClose={() => setMessage("")}>{message}</Alert>}
        <Card><CardContent sx={{ display: "grid", gap: 2 }}>
          <Typography variant="h6" fontWeight={600}>Select Farmer & Payment Period</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" }, gap: 2 }}>
            <TextField select fullWidth label="Farmer" value={farmerId} onChange={e => setFarmerId(e.target.value)} disabled={busy || farmerLoading}>
              <MenuItem value="">Select farmer</MenuItem>{farmers.map(f => <MenuItem key={f.id} value={f.id}>{f.farmerName} ({f.farmerCode})</MenuItem>)}
            </TextField>
            <TextField type="date" label="From Date" value={fromDate} onChange={e => setFromDate(e.target.value)} disabled={busy} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField type="date" label="To Date" value={toDate} onChange={e => setToDate(e.target.value)} disabled={busy} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: fromDate || undefined } }} />
          </Box>
          {fromDate && toDate && fromDate > toDate && <Alert severity="warning">To Date must not be before From Date.</Alert>}
          {balanceError && <Alert severity="error">{balanceError}</Alert>}
          {balanceLoading && <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}><CircularProgress size={22} /> Calculating balance...</Box>}
          {!valid && <Typography color="text.secondary">Select a farmer and both dates to calculate the balance automatically.</Typography>}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
            {[["Milk Quantity", currentBalance ? `${Number(currentBalance.totalQuantity).toFixed(2)} L` : "—", "text.primary"], ["Total Amount", currentBalance ? money(currentBalance.totalAmount) : "—", "text.primary"], ["Paid Amount", currentBalance ? money(currentBalance.paidAmount) : "—", "success.main"], ["Pending Balance", currentBalance ? money(currentBalance.pendingBalance) : "—", "warning.main"]].map(([label, value, color]) => <Card key={label} variant="outlined"><CardContent><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h5" fontWeight={700} color={color}>{value}</Typography></CardContent></Card>)}
          </Box>
          {currentBalance && Number(currentBalance.paidAmount) > 0 && Number(currentBalance.pendingBalance) > 0 && <Alert severity="warning">Select a fully unpaid period to make a new test payment.</Alert>}
          <Alert severity="info">Razorpay Test Mode: successful payments reduce the simulated balance only. No real money is transferred.</Alert>
          <Button variant="contained" size="large" disabled={busy || balanceLoading || !currentBalance || Number(currentBalance.pendingBalance) <= 0 || Number(currentBalance.paidAmount) > 0} onClick={payDemo} sx={{ justifySelf: "start" }}>{busy ? "Processing..." : currentBalance && Number(currentBalance.pendingBalance) === 0 ? "No Pending Balance" : "Pay to Farmer (Demo)"}</Button>
        </CardContent></Card>
        <Card><CardContent sx={{ display: "grid", gap: 2 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="h6" fontWeight={600}>Payment History</Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}><TextField select size="small" label="Filter Farmer" value={historyFarmer} onChange={e => setHistoryFarmer(e.target.value)} sx={{ minWidth: 200 }}><MenuItem value="">All farmers</MenuItem>{farmers.map(f => <MenuItem key={f.id} value={f.id}>{f.farmerName}</MenuItem>)}</TextField><Button variant="outlined" onClick={() => setRefresh(n => n + 1)} disabled={busy}>Refresh</Button></Box>
          </Box>
          {historyError && <Alert severity="error">{historyError}</Alert>}
          <TableContainer><Table size="small" sx={{ minWidth: 850 }}><TableHead><TableRow>{["Farmer", "From Date", "To Date", "Amount", "Payment Date", "Method", "Status", "Reference"].map(label => <TableCell key={label} sx={{ fontWeight: 700 }}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
            {historyLoading ? <TableRow><TableCell colSpan={8} align="center"><CircularProgress size={24} /></TableCell></TableRow> : history.length === 0 ? <TableRow><TableCell colSpan={8} align="center">{historyError ? "History unavailable" : "No paid transactions found."}</TableCell></TableRow> : history.map(p => <TableRow key={p.id} hover><TableCell>{p.farmerName || "—"}</TableCell><TableCell>{p.fromDate || "—"}</TableCell><TableCell>{p.toDate || "—"}</TableCell><TableCell>{money(p.totalAmount)}</TableCell><TableCell>{p.paymentDate || "—"}</TableCell><TableCell>{p.paymentMethod === "RAZORPAY_TEST" ? "Razorpay (Test)" : p.paymentMethod || "—"}</TableCell><TableCell><Chip label={p.paymentStatus === "TEST_SUCCESS" && p.paymentMethod === "RAZORPAY_TEST" ? "PAID" : p.paymentStatus} color="success" size="small" /></TableCell><TableCell>{p.transactionReference || "—"}</TableCell></TableRow>)}
          </TableBody></Table></TableContainer>
        </CardContent></Card>
      </Box>
    </DashboardLayout>
  );
}
