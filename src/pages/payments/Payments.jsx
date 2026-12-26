
import { useEffect, useState, useRef } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  MenuItem,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  Pagination,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import OpacityIcon from "@mui/icons-material/Opacity";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PaymentsIcon from "@mui/icons-material/Payments";
import RefreshIcon from "@mui/icons-material/Refresh";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const money = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatDate = (date) =>
  date ? date.split("-").reverse().join("-") : "—";

const errorText = (err, fallback) =>
  err?.response?.data?.message || fallback;

let checkoutPromise;

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();

  if (!checkoutPromise) {
    checkoutPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () =>
        window.Razorpay
          ? resolve()
          : reject(new Error("Checkout unavailable"));

      script.onerror = () => {
        script.remove();
        reject(new Error("Unable to load checkout"));
      };

      document.head.appendChild(script);
    }).catch((err) => {
      checkoutPromise = undefined;
      throw err;
    });
  }

  return checkoutPromise;
}

// Responsive Balance Card

function BalanceCard({ label, value, color, icon }) {
  return (
    <Card
      elevation={0}
      sx={{
        minWidth: 0,
        height: "100%",
        borderRadius: "14px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.default",
        backgroundImage: "none",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, md: 2 },
          "&:last-child": {
            pb: { xs: 1.5, md: 2 },
          },
        }}
      >
        <Box
          sx={{
            width: { xs: 34, md: 42 },
            height: { xs: 34, md: 42 },
            borderRadius: "50%",
            bgcolor: color,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 1,

            "& .MuiSvgIcon-root": {
              fontSize: { xs: 19, md: 23 },
            },
          }}
        >
          {icon}
        </Box>

        <Typography
          color="text.secondary"
          sx={{
            fontSize: {
              xs: "0.75rem",
              md: "0.875rem",
            },
            overflowWrap: "anywhere",
          }}
        >
          {label}
        </Typography>

        <Typography
          fontWeight={700}
          sx={{
            mt: 0.5,
            fontSize: {
              xs: "1.2rem",
              sm: "1.4rem",
              md: "1.6rem",
            },
            color,
            overflowWrap: "anywhere",
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

// Payment Status

function PaymentStatus({ payment }) {
  const isTest =
    payment.paymentMethod === "RAZORPAY_TEST";

  const successfulTest =
    isTest && payment.paymentStatus === "TEST_SUCCESS";

  return (
    <Chip
      label={
        successfulTest
          ? "PAID (TEST)"
          : payment.paymentStatus || "Unknown"
      }
      color={
        successfulTest || payment.paymentStatus === "PAID"
          ? "success"
          : "default"
      }
      size="small"
      variant="outlined"
      sx={{
        maxWidth: "100%",
        fontWeight: 600,
      }}
    />
  );
}

export default function Payments() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const [farmers, setFarmers] = useState([]);
  const [farmerId, setFarmerId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] =
    useState(false);
  const [balanceError, setBalanceError] = useState("");

  const [history, setHistory] = useState([]);
  const [historyFarmer, setHistoryFarmer] = useState("");
  const [historyLoading, setHistoryLoading] =
    useState(true);
  const [historyError, setHistoryError] = useState("");

  const [farmerError, setFarmerError] = useState("");
  const [farmerLoading, setFarmerLoading] =
    useState(true);

  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [mobilePage, setMobilePage] = useState(1);

  const pageSize = 10;

  const valid = Boolean(
    farmerId &&
      fromDate &&
      toDate &&
      fromDate <= toDate
  );

  const currentBalance =
    valid &&
    balance &&
    String(balance.farmerId) === String(farmerId) &&
    balance.fromDate === fromDate &&
    balance.toDate === toDate
      ? balance
      : null;

  // Load Farmers

  useEffect(() => {
    let active = true;

    api
      .get("/farmers")
      .then(({ data }) => {
        if (active) {
          setFarmers(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (active) {
          setFarmerError(
            errorText(err, "Unable to load farmers.")
          );
        }
      })
      .finally(() => {
        if (active) setFarmerLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Calculate Farmer Balance

  useEffect(() => {
    let active = true;

    setBalance(null);
    setBalanceError("");
    setBalanceLoading(valid);

    if (valid) {
      api
        .get(`/payments/farmer/${farmerId}/balance`, {
          params: {
            fromDate,
            toDate,
          },
        })
        .then(({ data }) => {
          if (active) setBalance(data);
        })
        .catch((err) => {
          if (active) {
            setBalanceError(
              errorText(
                err,
                "Unable to calculate balance."
              )
            );
          }
        })
        .finally(() => {
          if (active) setBalanceLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [farmerId, fromDate, toDate, valid, refresh]);

  // Load Payment History

  useEffect(() => {
    let active = true;

    setHistoryLoading(true);
    setHistoryError("");
    setHistory([]);
    setMobilePage(1);

    api
      .get("/payments/paid-history", {
        params: historyFarmer
          ? { farmerId: historyFarmer }
          : {},
      })
      .then(({ data }) => {
        if (active) {
          setHistory(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (active) {
          setHistoryError(
            errorText(
              err,
              "Unable to load paid history."
            )
          );
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [historyFarmer, refresh]);

  // Razorpay Test Payment

  async function payDemo() {
    if (
      busyRef.current ||
      balanceLoading ||
      !currentBalance ||
      Number(currentBalance.pendingBalance) <= 0 ||
      Number(currentBalance.paidAmount) > 0
    ) {
      return;
    }

    busyRef.current = true;

    setBusy(true);
    setError("");
    setMessage("");

    let verifying = false;

    const finish = () => {
      busyRef.current = false;
      setBusy(false);
    };

    try {
      await loadCheckout();

      const { data: order } = await api.post(
        `/razorpay/farmer-demo/${farmerId}`,
        null,
        {
          params: {
            fromDate,
            toDate,
          },
        }
      );

      if (
        !order.keyId?.startsWith("rzp_test_") ||
        !order.orderId ||
        order.currency !== "INR" ||
        Number(order.amount) <= 0
      ) {
        throw new Error("Invalid test order");
      }

      if (
        Number(order.amount) !==
        Math.round(
          Number(currentBalance.pendingBalance) * 100
        )
      ) {
        setRefresh((n) => n + 1);

        throw new Error(
          "Balance changed. Please review and retry."
        );
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,

        name: "DairyFlow",

        description:
          "Farmer payment demonstration only",

        theme: {
          color: "#1976d2",
        },

        handler: async (response) => {
          verifying = true;

          try {
            await api.post(
              "/razorpay/verify-farmer-demo",
              {
                razorpayOrderId:
                  response.razorpay_order_id,

                razorpayPaymentId:
                  response.razorpay_payment_id,

                razorpaySignature:
                  response.razorpay_signature,
              }
            );

            setBalance(null);
            setBalanceLoading(true);
            setHistoryFarmer("");
            setError("");

            setMessage(
              "Payment recorded successfully in Test Mode. Simulated balance updated; no real money transferred."
            );

            setRefresh((n) => n + 1);
          } catch (err) {
            setError(
              errorText(
                err,
                "Demo verification failed."
              )
            );
          } finally {
            finish();
          }
        },

        modal: {
          ondismiss: () => {
            if (!verifying) finish();
          },
        },
      });

      checkout.on("payment.failed", () => {
        setError(
          "Demo payment failed. Retry in checkout or close it."
        );
      });

      checkout.open();
    } catch (err) {
      setError(
        errorText(
          err,
          err.message ||
            "Unable to start demo checkout."
        )
      );

      finish();
    }
  }

  // Balance Summary Cards

  const summaryCards = [
    {
      label: "Milk Quantity",

      value: currentBalance
        ? `${Number(
            currentBalance.totalQuantity
          ).toFixed(2)} L`
        : "—",

      color: "#2563EB",
      icon: <OpacityIcon />,
    },

    {
      label: "Total Amount",

      value: currentBalance
        ? money(currentBalance.totalAmount)
        : "—",

      color: "#8B5CF6",
      icon: <CurrencyRupeeIcon />,
    },

    {
      label: "Paid Amount",

      value: currentBalance
        ? money(currentBalance.paidAmount)
        : "—",

      color: "#10B981",
      icon: <PaymentsIcon />,
    },

    {
      label: "Pending Balance",

      value: currentBalance
        ? money(currentBalance.pendingBalance)
        : "—",

      color: "#F59E0B",
      icon: <AccountBalanceWalletIcon />,
    },
  ];

  // Mobile History Pagination

  const pageCount = Math.max(
    1,
    Math.ceil(history.length / pageSize)
  );

  const currentPage = Math.min(
    mobilePage,
    pageCount
  );

  const visibleHistory = history.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const panelStyle = {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    borderRadius: {
      xs: "16px",
      md: "20px",
    },
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    backgroundImage: "none",
  };

  const contentStyle = {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: { xs: 1.5, md: 2 },
    p: { xs: 1.5, sm: 2, md: 3 },

    "&:last-child": {
      pb: { xs: 1.5, sm: 2, md: 3 },
    },
  };

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: { xs: 2, md: 3 },
        }}
      >
        {/* Page Heading */}

        <Box>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1.5rem",
                md: "2.125rem",
              },
            }}
          >
            Farmer Payments
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mt: 0.5,
              fontSize: {
                xs: "0.85rem",
                md: "1rem",
              },
            }}
          >
            Manage milk collection balances and view
            paid transactions.
          </Typography>
        </Box>

        {/* Notifications */}

        {farmerError && (
          <Alert severity="error">
            {farmerError}
          </Alert>
        )}

        {error && (
          <Alert
            severity="error"
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {message && (
          <Alert
            severity="success"
            onClose={() => setMessage("")}
          >
            {message}
          </Alert>
        )}

        {/* Farmer Payment Section */}

        <Card elevation={0} sx={panelStyle}>
          <CardContent sx={contentStyle}>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                fontSize: {
                  xs: "1.05rem",
                  md: "1.25rem",
                },
              }}
            >
              Select Farmer & Payment Period
            </Typography>

            {/* Responsive Farmer and Date Selection */}

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "minmax(0, 2fr) repeat(2, minmax(0, 1fr))",
                },

                gap: 1.5,

                "& .MuiTextField-root": {
                  minWidth: 0,
                },
              }}
            >
              <TextField
                select
                fullWidth
                label="Farmer"
                size={isMobile ? "small" : "medium"}
                value={farmerId}
                onChange={(e) =>
                  setFarmerId(e.target.value)
                }
                disabled={busy || farmerLoading}
                sx={{
                  gridColumn: {
                    xs: "1 / -1",
                    md: "auto",
                  },
                }}
              >
                <MenuItem value="">
                  Select farmer
                </MenuItem>

                {farmers.map((farmer) => (
                  <MenuItem
                    key={farmer.id}
                    value={farmer.id}
                    sx={{ whiteSpace: "normal" }}
                  >
                    {farmer.farmerName} (
                    {farmer.farmerCode})
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                type="date"
                label="From Date"
                size={isMobile ? "small" : "medium"}
                value={fromDate}
                onChange={(e) =>
                  setFromDate(e.target.value)
                }
                disabled={busy}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
              />

              <TextField
                fullWidth
                type="date"
                label="To Date"
                size={isMobile ? "small" : "medium"}
                value={toDate}
                onChange={(e) =>
                  setToDate(e.target.value)
                }
                disabled={busy}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                  htmlInput: {
                    min: fromDate || undefined,
                  },
                }}
              />
            </Box>

            {/* Date Validation */}

            {fromDate &&
              toDate &&
              fromDate > toDate && (
                <Alert severity="warning">
                  To Date must not be before From Date.
                </Alert>
              )}

            {balanceError && (
              <Alert severity="error">
                {balanceError}
              </Alert>
            )}

            {balanceLoading && (
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
              >
                <CircularProgress size={22} />

                <Typography variant="body2">
                  Calculating balance...
                </Typography>
              </Stack>
            )}

            {!valid && (
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Select a farmer and both dates to
                calculate the balance automatically.
              </Typography>
            )}

            {/* Balance Summary */}

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },

                gap: { xs: 1, md: 2 },
              }}
            >
              {summaryCards.map((card) => (
                <BalanceCard
                  key={card.label}
                  {...card}
                />
              ))}
            </Box>

            {/* Payment Validation */}

            {currentBalance &&
              Number(currentBalance.paidAmount) > 0 &&
              Number(currentBalance.pendingBalance) >
                0 && (
                <Alert severity="warning">
                  Select a fully unpaid period to make
                  a new test payment.
                </Alert>
              )}

            {/* Test Mode Information */}

            <Alert
              severity="info"
              sx={{
                borderRadius: "12px",
                fontSize: {
                  xs: "0.75rem",
                  md: "0.875rem",
                },
                alignItems: "flex-start",
              }}
            >
              <Typography
                variant="body2"
                fontWeight={700}
                mb={0.5}
              >
                Razorpay Test Mode
              </Typography>

              Successful payments reduce the simulated
              balance only. No real money is transferred.
            </Alert>

            {/* Pay to Farmer Button */}

            <Button
              variant="contained"
              size="large"
              startIcon={
                busy ? (
                  <CircularProgress
                    size={20}
                    color="inherit"
                  />
                ) : (
                  <PaymentsIcon />
                )
              }
              disabled={
                busy ||
                balanceLoading ||
                !currentBalance ||
                Number(
                  currentBalance.pendingBalance
                ) <= 0 ||
                Number(currentBalance.paidAmount) > 0
              }
              onClick={payDemo}
              sx={{
                justifySelf: {
                  xs: "stretch",
                  sm: "start",
                },
                minHeight: 46,
                px: 3,
                borderRadius: "12px",
              }}
            >
              {busy
                ? "Processing..."
                : currentBalance &&
                    Number(
                      currentBalance.pendingBalance
                    ) === 0
                  ? "No Pending Balance"
                  : "Pay to Farmer (Demo)"}
            </Button>
          </CardContent>
        </Card>

        {/* Payment History Section */}

        <Card elevation={0} sx={panelStyle}>
          <CardContent sx={contentStyle}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
            >
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{
                  fontSize: {
                    xs: "1.05rem",
                    md: "1.25rem",
                  },
                }}
              >
                Payment History
              </Typography>

              <Chip
                size="small"
                variant="outlined"
                color="primary"
                label={`${history.length} Transactions`}
              />
            </Stack>

            {/* History Filters */}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr) auto",
                  sm: "minmax(0, 240px) auto",
                },
                gap: 1,
                justifyContent: "start",
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="Filter Farmer"
                value={historyFarmer}
                onChange={(e) =>
                  setHistoryFarmer(e.target.value)
                }
                disabled={farmerLoading}
                sx={{ minWidth: 0 }}
              >
                <MenuItem value="">
                  All farmers
                </MenuItem>

                {farmers.map((farmer) => (
                  <MenuItem
                    key={farmer.id}
                    value={farmer.id}
                    sx={{ whiteSpace: "normal" }}
                  >
                    {farmer.farmerName}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() =>
                  setRefresh((n) => n + 1)
                }
                disabled={busy || historyLoading}
                sx={{
                  minHeight: 40,
                  borderRadius: "10px",
                  px: { xs: 1, md: 2 },
                }}
              >
                Refresh
              </Button>
            </Box>

            {/* Loading and Empty States */}

            {historyLoading ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 4,
                }}
              >
                <CircularProgress size={28} />
              </Box>
            ) : historyError ? (
              <Alert severity="error">
                {historyError}
              </Alert>
            ) : history.length === 0 ? (
              <Alert severity="info">
                No paid transactions found.
              </Alert>
            ) : isMobile ? (
              /* Mobile Payment History Cards */

              <Stack spacing={1.5}>
                {visibleHistory.map((payment) => (
                  <Box
                    key={payment.id}
                    sx={{
                      p: 1.5,
                      minWidth: 0,
                      borderRadius: "14px",
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "background.default",
                    }}
                  >
                    {/* Farmer and Payment Status */}

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      gap={1}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          fontWeight={700}
                          sx={{
                            overflowWrap: "anywhere",
                          }}
                        >
                          {payment.farmerName || "—"}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Transaction #{payment.id}
                        </Typography>
                      </Box>

                      <PaymentStatus
                        payment={payment}
                      />
                    </Stack>

                    {/* Payment Amount */}

                    <Box sx={{ my: 1.5 }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Payment Amount
                      </Typography>

                      <Typography
                        fontWeight={700}
                        color="success.main"
                        sx={{
                          fontSize: "1.6rem",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {money(payment.totalAmount)}
                      </Typography>
                    </Box>

                    {/* Payment Period */}

                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: "10px",
                        bgcolor: "action.hover",
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        mb={1}
                      >
                        <CalendarMonthIcon
                          fontSize="small"
                          color="action"
                        />

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Payment Period
                        </Typography>
                      </Stack>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(2, minmax(0, 1fr))",
                          gap: 1,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            From Date
                          </Typography>

                          <Typography
                            fontWeight={600}
                            variant="body2"
                          >
                            {formatDate(
                              payment.fromDate
                            )}
                          </Typography>
                        </Box>

                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            To Date
                          </Typography>

                          <Typography
                            fontWeight={600}
                            variant="body2"
                          >
                            {formatDate(
                              payment.toDate
                            )}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Payment Details */}

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(2, minmax(0, 1fr))",
                        gap: 1.5,
                        my: 1.5,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Payment Date
                        </Typography>

                        <Typography
                          variant="body2"
                          fontWeight={600}
                        >
                          {formatDate(
                            payment.paymentDate
                          )}
                        </Typography>
                      </Box>

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Payment Method
                        </Typography>

                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{
                            overflowWrap: "anywhere",
                          }}
                        >
                          {payment.paymentMethod ===
                          "RAZORPAY_TEST"
                            ? "Razorpay (Test)"
                            : payment.paymentMethod ||
                              "—"}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Transaction Reference */}

                    <Box
                      sx={{
                        pt: 1.5,
                        borderTop: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Transaction Reference
                      </Typography>

                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{
                          overflowWrap: "anywhere",
                          userSelect: "text",
                        }}
                      >
                        {payment.transactionReference ||
                          "—"}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                {/* Mobile Pagination */}

                {pageCount > 1 && (
                  <Pagination
                    count={pageCount}
                    page={currentPage}
                    onChange={(_, page) =>
                      setMobilePage(page)
                    }
                    color="primary"
                    size="small"
                    siblingCount={0}
                    sx={{
                      alignSelf: "center",
                      py: 1.5,
                    }}
                  />
                )}
              </Stack>
            ) : (
              /* Desktop Payment History Table */

              <TableContainer
                sx={{
                  width: "100%",
                  maxWidth: "100%",
                  overflowX: "auto",
                  borderRadius: "12px",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Table
                  size="small"
                  sx={{ minWidth: 850 }}
                >
                  <TableHead>
                    <TableRow
                      sx={{
                        bgcolor: "action.hover",
                      }}
                    >
                      {[
                        "Farmer",
                        "From Date",
                        "To Date",
                        "Amount",
                        "Payment Date",
                        "Method",
                        "Status",
                        "Reference",
                      ].map((label) => (
                        <TableCell
                          key={label}
                          sx={{
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {label}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {history.map((payment) => (
                      <TableRow
                        key={payment.id}
                        hover
                      >
                        <TableCell>
                          {payment.farmerName || "—"}
                        </TableCell>

                        <TableCell
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          {formatDate(
                            payment.fromDate
                          )}
                        </TableCell>

                        <TableCell
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          {formatDate(payment.toDate)}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: "success.main",
                          }}
                        >
                          {money(payment.totalAmount)}
                        </TableCell>

                        <TableCell
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          {formatDate(
                            payment.paymentDate
                          )}
                        </TableCell>

                        <TableCell>
                          {payment.paymentMethod ===
                          "RAZORPAY_TEST"
                            ? "Razorpay (Test)"
                            : payment.paymentMethod ||
                              "—"}
                        </TableCell>

                        <TableCell>
                          <PaymentStatus
                            payment={payment}
                          />
                        </TableCell>

                        <TableCell>
                          {payment.transactionReference ||
                            "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Box>
    </DashboardLayout>
  );
}
