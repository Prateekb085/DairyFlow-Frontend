
import React, { useEffect, useRef, useState } from "react";

import {
    Alert,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Autocomplete,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Stack,
    Typography,
} from "@mui/material";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocalDrinkIcon from "@mui/icons-material/LocalDrink";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import PaymentIcon from "@mui/icons-material/Payment";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const emptyCustomer = {name:"", mobileNumber:"", email:"", address:""};
const emptyBill = () => ({fromDate:today(), toDate:today(), totalMilkQuantity:"", ratePerLiter:""});
const validDecimal = v => /^\d+(\.\d{1,2})?$/.test(v) && Number(v)>0 && Number(v)<=99999999.99;
const previewAmount = f => {
    if (!validDecimal(f.totalMilkQuantity) || !validDecimal(f.ratePerLiter)) return 0;
    const cents = v => BigInt(v.split(".")[0])*100n + BigInt((v.split(".")[1] || "").padEnd(2,"0"));
    return Number((cents(f.totalMilkQuantity)*cents(f.ratePerLiter)+50n)/100n)/100;
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
    }).format(Number(amount || 0));

const formatDate = (date) => {
    if (!date) return "-";

    const parts = String(date).split("-");

    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    return date;
};

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message ||
    error.response?.data?.error ||
    fallback;

let razorpayScriptPromise = null;

const loadRazorpayScript = () => {
    if (window.Razorpay) {
        return Promise.resolve(true);
    }

    if (!razorpayScriptPromise) {
        razorpayScriptPromise = new Promise((resolve) => {
            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => {
                resolve(Boolean(window.Razorpay));
            };

            script.onerror = () => {
                script.remove();
                resolve(false);
            };

            document.body.appendChild(script);
        }).then((loaded) => {
            if (!loaded) {
                razorpayScriptPromise = null;
            }

            return loaded;
        });
    }

    return razorpayScriptPromise;
};

function SummaryCard({ title, value, icon, color }) {
    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 3,
                height: "100%",
                bgcolor: "background.paper",
                color: "text.primary",
            }}
        >
            <CardContent>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                        >
                            {title}
                        </Typography>

                        <Typography
                            variant="h5"
                            fontWeight={700}
                            sx={{ overflowWrap: "anywhere" }}
                        >
                            {value}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            flexShrink: 0,
                            borderRadius: 3,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: `${color}.main`,
                            color: `${color}.contrastText`,
                        }}
                    >
                        {icon}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

function CustomerBills() {
    const [customers, setCustomers] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const [bills, setBills] = useState([]);

    const [customersLoading, setCustomersLoading] =
        useState(false);

    const [billsLoading, setBillsLoading] =
        useState(false);

    const [payingBillId, setPayingBillId] =
        useState(null);

    const [message, setMessage] = useState(null);

    const [dialog, setDialog] = useState(null);
    const [customerForm, setCustomerForm] = useState(emptyCustomer);
    const [billForm, setBillForm] = useState(emptyBill);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const saveLock = useRef(false);
    const requestIdRef = useRef(0);
    const paymentLockRef = useRef(false);

    const showMessage = (severity, text) => {
        setMessage({ severity, text });
    };

    const fetchCustomers = async () => {
        try {
            setCustomersLoading(true);

            const response = await api.get("/customers");

            setCustomers(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );
        } catch (error) {
            showMessage(
                "error",
                getErrorMessage(
                    error,
                    "Unable to fetch customers."
                )
            );
        } finally {
            setCustomersLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();

        return () => {
            requestIdRef.current += 1;
        };
    }, []);

    const fetchBills = async (
        id,
        clearMessage = true
    ) => {
        const requestId = ++requestIdRef.current;

        setCustomerId(id);
        setBills([]);

        if (clearMessage) {
            setMessage(null);
        }

        if (!id) {
            setBillsLoading(false);
            return true;
        }

        try {
            setBillsLoading(true);

            const response = await api.get(
                `/customers/${id}/bills`
            );

            if (requestId !== requestIdRef.current) {
                return false;
            }

            setBills(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

            return true;
        } catch (error) {
            if (requestId === requestIdRef.current) {
                showMessage(
                    "error",
                    getErrorMessage(
                        error,
                        "Unable to fetch customer bills."
                    )
                );
            }

            return false;
        } finally {
            if (requestId === requestIdRef.current) {
                setBillsLoading(false);
            }
        }
    };

    const openCustomer = (customer = null) => {
        setEditId(customer?.id ?? null);
        setCustomerForm(customer ? Object.fromEntries(Object.keys(emptyCustomer).map(k => [k, customer[k] ?? ""])) : {...emptyCustomer});
        setFormError("");
        setDialog("customer");
    };
    const closeDialog = () => { if (!saveLock.current) setDialog(null); };
    const saveCustomer = async (event) => {
        event.preventDefault();
        if (saveLock.current) return;
        const data = Object.fromEntries(Object.entries(customerForm).map(([k,v]) => [k,v.trim()]));
        if (!data.name || !/^\d{10}$/.test(data.mobileNumber) || (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) || Object.values(data).some(v=>v.length>255)) {
            setFormError("Enter a name, valid 10-digit mobile number and valid optional email. Maximum 255 characters per field."); return;
        }
        saveLock.current = true; setSaving(true); setFormError("");
        try {
            const response = editId ? await api.put(`/customers/${editId}`, data) : await api.post("/customers", data);
            const saved = response.data;
            setCustomers(prev => [...prev.filter(c=>String(c.id)!==String(saved.id)),saved]);
            setDialog(null);
            const refreshed = await fetchBills(saved.id, false);
            if (refreshed) showMessage("success", editId ? "Customer updated successfully." : "Customer added successfully.");
        } catch(error) { setFormError(getErrorMessage(error,"Unable to save customer.")); }
        finally { saveLock.current=false; setSaving(false); }
    };
    const saveBill = async (event) => {
        event.preventDefault();
        if (saveLock.current) return;
        const f = billForm;
        if (!customerId || !f.fromDate || !f.toDate || f.fromDate>f.toDate || f.toDate>today() || !validDecimal(f.totalMilkQuantity) || !validDecimal(f.ratePerLiter) || previewAmount(f)<=0 || previewAmount(f)>9999999999.99) {
            setFormError("Select valid dates and positive quantity/rate with at most two decimal places. Check the bill amount."); return;
        }
        saveLock.current=true; setSaving(true); setFormError("");
        try {
            await api.post(`/customers/${customerId}/bills`, null, {params:f});
            setDialog(null);
            if (await fetchBills(customerId,false)) showMessage("success","Bill generated successfully.");
        } catch(error) { setFormError(getErrorMessage(error,"Unable to generate bill.")); }
        finally { saveLock.current=false; setSaving(false); }
    };

    const finishPayment = () => {
        paymentLockRef.current = false;
        setPayingBillId(null);
    };

    const payBill = async (bill) => {
        if (
            paymentLockRef.current ||
            bill.status !== "PENDING"
        ) {
            return;
        }

        paymentLockRef.current = true;

        const selectedCustomerId = customerId;
        let verificationStarted = false;

        try {
            setPayingBillId(bill.id);
            setMessage(null);

            const scriptLoaded =
                await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay Checkout."
                );
            }

            const orderResponse = await api.post(
                `/razorpay/customer-bill/${bill.id}`
            );

            const order = orderResponse.data;

            if (
                !order?.keyId ||
                !order?.orderId ||
                !order?.amount ||
                !order?.currency
            ) {
                throw new Error(
                    "Invalid payment order received."
                );
            }

            if (!order.keyId.startsWith("rzp_test_")) {
                throw new Error("Only Razorpay test mode is enabled during development.");
            }

            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "DairyFlow",
                description: `Milk Bill #${bill.id}`,
                order_id: order.orderId,

                handler: async (paymentResponse) => {
                    verificationStarted = true;

                    try {
                        await api.post(
                            "/razorpay/verify-payment",
                            {
                                razorpayOrderId:
                                    paymentResponse.razorpay_order_id,

                                razorpayPaymentId:
                                    paymentResponse.razorpay_payment_id,

                                razorpaySignature:
                                    paymentResponse.razorpay_signature,
                            }
                        );

                        const refreshed = await fetchBills(
                            selectedCustomerId,
                            false
                        );

                        if (refreshed) {
                            showMessage(
                                "success",
                                "Payment successful and verified!"
                            );
                        } else {
                            showMessage(
                                "warning",
                                "Payment verified, but bills could not be refreshed. Refresh before attempting another payment."
                            );
                        }
                    } catch (error) {
                        await fetchBills(
                            selectedCustomerId,
                            false
                        );

                        showMessage(
                            "error",
                            "Payment verification could not be confirmed. Check the payment status before retrying."
                        );
                    } finally {
                        finishPayment();
                    }
                },

                modal: {
                    ondismiss: () => {
                        if (!verificationStarted) {
                            showMessage(
                                "info",
                                "Payment window closed."
                            );

                            finishPayment();
                        }
                    },
                },

                theme: {
                    color: "#16a34a",
                },
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", () => {
                showMessage(
                    "error",
                    "Payment attempt failed. Check the checkout window or close it."
                );
            });

            razorpay.open();
        } catch (error) {
            showMessage(
                "error",
                getErrorMessage(
                    error,
                    error.message || "Unable to start payment."
                )
            );

            finishPayment();
        }
    };

    const totalBills = bills.length;

    const totalAmount = bills.reduce(
        (sum, bill) =>
            sum + Number(bill.totalAmount || 0),
        0
    );

    const paidAmount = bills
        .filter((bill) => bill.status === "PAID")
        .reduce(
            (sum, bill) =>
                sum + Number(bill.totalAmount || 0),
            0
        );

    const pendingAmount = bills
        .filter((bill) => bill.status === "PENDING")
        .reduce(
            (sum, bill) =>
                sum + Number(bill.totalAmount || 0),
            0
        );

    const selectedCustomer = customers.find(
        (customer) =>
            String(customer.id) === String(customerId)
    );

    const paymentInProgress = payingBillId !== null;
    const busy = paymentInProgress || saving || customersLoading || billsLoading;
    const filteredCustomers = customers.filter(c => [c.name,c.mobileNumber,c.email,c.address].some(v=>String(v??"").toLowerCase().includes(search.trim().toLowerCase())));

    return (
        <DashboardLayout>
            <Box
                sx={{
                    width: "100%",
                    minWidth: 0,
                    color: "text.primary",
                    pb: 4,
                }}
            >
                {/* Page Header */}

                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{
                        xs: "flex-start",
                        sm: "center",
                    }}
                    spacing={2}
                    mb={3}
                >
                    <Box>
                        <Typography
                            variant="h4"
                            fontWeight={700}
                            sx={{
                                fontSize: {
                                    xs: "1.6rem",
                                    md: "2rem",
                                },
                            }}
                        >
                            Customer Milk Bills
                        </Typography>

                        <Typography
                            color="text.secondary"
                            mt={0.7}
                        >
                            View customer bills and manage
                            milk payments.
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        disabled={
                            customersLoading ||
                            billsLoading ||
                            paymentInProgress
                        }
                        onClick={() => {
                            fetchCustomers();
                            if (customerId) fetchBills(customerId);
                        }}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                        }}
                    >
                        Refresh
                    </Button>
                </Stack>

                <Stack direction={{xs:"column",sm:"row"}} spacing={1.5} mb={3}>
                    <Button variant="contained" disabled={busy} onClick={()=>openCustomer()}>Add Customer</Button>
                    <Button variant="outlined" disabled={busy} onClick={()=>{setSearch("");setDialog("manage");}}>Manage Customers ({customers.length})</Button>
                    <Button variant="contained" color="success" disabled={busy || !selectedCustomer} onClick={()=>{setBillForm(emptyBill());setFormError("");setDialog("bill");}}>Generate Bill</Button>
                </Stack>
                <Typography variant="body2" color="text.secondary" mb={1}>Summary for selected customer</Typography>
                {/* Summary Cards */}

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                            lg: "repeat(4, minmax(0, 1fr))",
                        },
                        gap: 2,
                        mb: 3,
                    }}
                >
                    <SummaryCard
                        title="Total Bills"
                        value={totalBills}
                        icon={<ReceiptLongIcon />}
                        color="primary"
                    />

                    <SummaryCard
                        title="Total Bill Amount"
                        value={formatCurrency(totalAmount)}
                        icon={<CurrencyRupeeIcon />}
                        color="info"
                    />

                    <SummaryCard
                        title="Paid Amount"
                        value={formatCurrency(paidAmount)}
                        icon={<CheckCircleOutlineIcon />}
                        color="success"
                    />

                    <SummaryCard
                        title="Pending Amount"
                        value={formatCurrency(pendingAmount)}
                        icon={<AccountBalanceWalletIcon />}
                        color="warning"
                    />
                </Box>

                {/* Customer Selection */}

                <Card
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        mb: 3,
                        bgcolor: "background.paper",
                    }}
                >
                    <CardContent
                        sx={{ p: { xs: 2, md: 3 } }}
                    >
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            mb={2}
                        >
                            <PersonOutlineIcon color="primary" />

                            <Typography
                                variant="h6"
                                fontWeight={600}
                            >
                                Select Customer
                            </Typography>
                        </Stack>

                        <Autocomplete options={customers} value={selectedCustomer || null}
                            disabled={busy} isOptionEqualToValue={(a,b)=>String(a.id)===String(b.id)}
                            getOptionLabel={c=>`${c.name} - ${c.mobileNumber}`}
                            onChange={(_,c)=>fetchBills(c?.id ?? "")}
                            renderInput={params=><TextField {...params} label="Search or select customer"/>}/>


                        {customersLoading && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={2}
                            >
                                Loading customers...
                            </Typography>
                        )}

                        {selectedCustomer && (
                            <Box mt={2}>
                                <Typography fontWeight={600}>
                                    {selectedCustomer.name}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {selectedCustomer.mobileNumber}
                                    {selectedCustomer.email && ` · ${selectedCustomer.email}`}
                                    {selectedCustomer.address && ` · ${selectedCustomer.address}`}
                                </Typography>
                            </Box>
                        )}
                    </CardContent>
                </Card>

                <Dialog open={dialog === "customer"} onClose={closeDialog} fullWidth maxWidth="sm">
                    <Box component="form" onSubmit={saveCustomer}>
                        <DialogTitle>{editId ? "Edit Customer" : "Add Customer"}</DialogTitle>
                        <DialogContent><Stack spacing={2} pt={1}>
                            {formError && <Alert severity="error">{formError}</Alert>}
                            {Object.entries({name:"Customer name",mobileNumber:"Mobile number",email:"Email (optional)",address:"Address (optional)"}).map(([key,label])=><TextField key={key} label={label} value={customerForm[key]} required={key==="name"||key==="mobileNumber"} disabled={saving} fullWidth multiline={key==="address"} type={key==="email"?"email":"text"} inputProps={{maxLength:key==="mobileNumber"?10:255,inputMode:key==="mobileNumber"?"numeric":undefined}} onChange={e=>setCustomerForm(prev=>({...prev,[key]:e.target.value}))}/>)}
                        </Stack></DialogContent>
                        <DialogActions><Button disabled={saving} onClick={closeDialog}>Cancel</Button><Button type="submit" variant="contained" disabled={saving}>{saving?"Saving...":"Save Customer"}</Button></DialogActions>
                    </Box>
                </Dialog>
                <Dialog open={dialog === "manage"} onClose={closeDialog} fullWidth maxWidth="md">
                    <DialogTitle>Manage Customers</DialogTitle>
                    <DialogContent><Stack spacing={2} pt={1}>
                        <TextField fullWidth label="Search name, mobile, email or address" value={search} onChange={e=>setSearch(e.target.value)}/>
                        {!filteredCustomers.length && <Typography color="text.secondary">No matching customers.</Typography>}
                        {filteredCustomers.map(c=><Card key={c.id} variant="outlined" sx={{borderRadius:2}}><CardContent><Stack direction={{xs:"column",sm:"row"}} justifyContent="space-between" spacing={1}><Box sx={{overflowWrap:"anywhere"}}><Typography fontWeight={700}>{c.name}</Typography><Typography color="text.secondary">{c.mobileNumber}</Typography><Typography variant="body2">{c.email || ""}</Typography><Typography variant="body2">{c.address || ""}</Typography></Box><Stack direction="row"><Button onClick={()=>{setDialog(null);fetchBills(c.id);}}>View Bills</Button><Button onClick={()=>openCustomer(c)}>Edit</Button></Stack></Stack></CardContent></Card>)}
                    </Stack></DialogContent>
                    <DialogActions><Button onClick={closeDialog}>Close</Button></DialogActions>
                </Dialog>
                <Dialog open={dialog === "bill"} onClose={closeDialog} fullWidth maxWidth="sm">
                    <Box component="form" onSubmit={saveBill}>
                        <DialogTitle>Generate Milk Bill</DialogTitle>
                        <DialogContent><Stack spacing={2} pt={1}>
                            {formError && <Alert severity="error">{formError}</Alert>}
                            <Typography fontWeight={600}>{selectedCustomer?.name} · {selectedCustomer?.mobileNumber}</Typography>
                            {Object.entries({fromDate:"From date",toDate:"To date",totalMilkQuantity:"Milk quantity (litres)",ratePerLiter:"Rate per litre (₹)"}).map(([key,label])=>{
                                const date=key.endsWith("Date");
                                return <TextField key={key} label={label} required fullWidth disabled={saving} type={date?"date":"text"} InputLabelProps={date?{shrink:true}:undefined} inputProps={date?{max:today()}:{inputMode:"decimal"}} value={billForm[key]} onChange={e=>setBillForm(prev=>({...prev,[key]:e.target.value}))}/>;
                            })}
                            <Box sx={{bgcolor:"action.hover",p:2,borderRadius:2}}><Typography color="text.secondary">Estimated bill amount</Typography><Typography variant="h4" fontWeight={700}>{formatCurrency(previewAmount(billForm))}</Typography><Typography variant="caption">Final amount is calculated by the server.</Typography></Box>
                        </Stack></DialogContent>
                        <DialogActions><Button disabled={saving} onClick={closeDialog}>Cancel</Button><Button type="submit" variant="contained" color="success" disabled={saving}>{saving?"Generating...":"Generate Bill"}</Button></DialogActions>
                    </Box>
                </Dialog>
                {/* Notifications */}

                {message && (
                    <Alert
                        severity={message.severity}
                        onClose={() => setMessage(null)}
                        sx={{ mb: 3, borderRadius: 2 }}
                    >
                        {message.text}
                    </Alert>
                )}

                {/* Bill History Header */}

                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    mb={2}
                >
                    <Typography
                        variant="h6"
                        fontWeight={700}
                    >
                        Bill History
                    </Typography>

                    <Chip
                        label={`${totalBills} Bills`}
                        color="primary"
                        variant="outlined"
                        size="small"
                    />
                </Stack>

                {/* Loading State */}

                {billsLoading && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            py: 6,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                )}

                {/* Empty State */}

                {!billsLoading && bills.length === 0 && (
                    <Card
                        variant="outlined"
                        sx={{
                            borderRadius: 3,
                            textAlign: "center",
                            py: 5,
                            px: 2,
                        }}
                    >
                        <ReceiptLongIcon
                            sx={{
                                fontSize: 60,
                                color: "text.disabled",
                                mb: 1,
                            }}
                        />

                        <Typography
                            variant="h6"
                            fontWeight={600}
                        >
                            {!customerId
                                ? "Select a Customer"
                                : message?.severity === "error"
                                ? "Bills unavailable"
                                : "No Bills Found"}
                        </Typography>

                        <Typography
                            color="text.secondary"
                            variant="body2"
                            mt={1}
                        >
                            {!customerId
                                ? "Choose a customer to view their milk bill history."
                                : message?.severity === "error"
                                ? "Check the error message and try refreshing."
                                : "No milk bills are available for this customer."}
                        </Typography>
                    </Card>
                )}

                {/* Bill Cards */}

                {!billsLoading && bills.length > 0 && (
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                lg: "repeat(2, minmax(0, 1fr))",
                            },
                            gap: 2.5,
                        }}
                    >
                        {bills.map((bill) => (
                            <Card
                                key={bill.id}
                                variant="outlined"
                                sx={{
                                    borderRadius: 3,
                                    bgcolor: "background.paper",
                                    color: "text.primary",
                                    transition:
                                        "box-shadow 0.2s, border-color 0.2s",
                                    "&:hover": {
                                        boxShadow: 4,
                                        borderColor: "primary.main",
                                    },
                                }}
                            >
                                <CardContent
                                    sx={{
                                        p: { xs: 2, md: 3 },
                                    }}
                                >
                                    <Stack
                                        direction="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                        spacing={1}
                                        mb={2}
                                    >
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            spacing={1}
                                        >
                                            <ReceiptLongIcon color="primary" />

                                            <Typography
                                                variant="h6"
                                                fontWeight={700}
                                            >
                                                Bill #{bill.id}
                                            </Typography>
                                        </Stack>

                                        <Chip
                                            label={bill.status || "UNKNOWN"}
                                            color={
                                                bill.status === "PAID"
                                                    ? "success"
                                                    : bill.status === "PENDING"
                                                    ? "warning"
                                                    : "default"
                                            }
                                            size="small"
                                            sx={{ fontWeight: 600 }}
                                        />
                                    </Stack>

                                    <Divider sx={{ mb: 2 }} />

                                    <Stack spacing={2}>
                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            alignItems="center"
                                        >
                                            <CalendarMonthIcon
                                                color="action"
                                            />

                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Billing Period
                                                </Typography>

                                                <Typography
                                                    fontWeight={500}
                                                >
                                                    {formatDate(bill.fromDate)}
                                                    {" to "}
                                                    {formatDate(bill.toDate)}
                                                </Typography>
                                            </Box>
                                        </Stack>

                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            alignItems="center"
                                        >
                                            <LocalDrinkIcon color="action" />

                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Milk Quantity
                                                </Typography>

                                                <Typography
                                                    fontWeight={600}
                                                >
                                                    {bill.totalMilkQuantity} Litres
                                                </Typography>
                                            </Box>
                                        </Stack>

                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            alignItems="center"
                                        >
                                            <CurrencyRupeeIcon color="action" />

                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Rate per Litre
                                                </Typography>

                                                <Typography
                                                    fontWeight={600}
                                                >
                                                    {formatCurrency(
                                                        bill.ratePerLiter
                                                    )}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Stack>

                                    <Divider sx={{ my: 2.5 }} />

                                    <Box
                                        sx={{
                                            bgcolor: "action.hover",
                                            borderRadius: 2,
                                            p: 2,
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Total Bill Amount
                                        </Typography>

                                        <Typography
                                            variant="h4"
                                            fontWeight={700}
                                            color={
                                                bill.status === "PAID"
                                                    ? "success.main"
                                                    : "text.primary"
                                            }
                                            mt={0.5}
                                        >
                                            {formatCurrency(
                                                bill.totalAmount
                                            )}
                                        </Typography>
                                    </Box>

                                    {bill.status === "PENDING" && (
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            color="success"
                                            disabled={busy}
                                            onClick={() => payBill(bill)}
                                            startIcon={
                                                payingBillId === bill.id ? (
                                                    <CircularProgress
                                                        size={18}
                                                        color="inherit"
                                                    />
                                                ) : (
                                                    <PaymentIcon />
                                                )
                                            }
                                            sx={{
                                                mt: 2,
                                                py: 1.3,
                                                borderRadius: 2,
                                                fontWeight: 600,
                                                textTransform: "none",
                                            }}
                                        >
                                            {payingBillId === bill.id
                                                ? "Processing Payment..."
                                                : "Pay Now"}
                                        </Button>
                                    )}

                                    {bill.status === "PAID" && (
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            justifyContent="center"
                                            spacing={1}
                                            mt={2}
                                            color="success.main"
                                        >
                                            <CheckCircleOutlineIcon />

                                            <Typography fontWeight={600}>
                                                Paid
                                            </Typography>
                                        </Stack>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                )}
            </Box>
        </DashboardLayout>
    );
}

export default CustomerBills;
