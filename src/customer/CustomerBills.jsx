
import React, { useEffect, useRef, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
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
                            if (customerId) {
                                fetchBills(customerId);
                            } else {
                                fetchCustomers();
                            }
                        }}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                        }}
                    >
                        Refresh
                    </Button>
                </Stack>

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

                        <FormControl fullWidth>
                            <InputLabel id="customer-select-label">
                                Customer
                            </InputLabel>

                            <Select
                                labelId="customer-select-label"
                                value={customerId}
                                label="Customer"
                                disabled={
                                    customersLoading ||
                                    paymentInProgress
                                }
                                onChange={(event) =>
                                    fetchBills(event.target.value)
                                }
                                sx={{ borderRadius: 2 }}
                            >
                                <MenuItem value="">
                                    Select Customer
                                </MenuItem>

                                {customers.map((customer) => (
                                    <MenuItem
                                        key={customer.id}
                                        value={customer.id}
                                        sx={{
                                            whiteSpace: "normal",
                                            overflowWrap: "anywhere",
                                        }}
                                    >
                                        {customer.name} -{" "}
                                        {customer.mobileNumber}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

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
                                </Typography>
                            </Box>
                        )}
                    </CardContent>
                </Card>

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
                                            disabled={paymentInProgress}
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
