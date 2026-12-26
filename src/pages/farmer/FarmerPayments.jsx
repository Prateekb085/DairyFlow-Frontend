import { useCallback, useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  LinearProgress,
  Pagination,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import ScienceIcon from "@mui/icons-material/Science";
import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import FarmerLayout from "../../components/farmer/FarmerLayout";
import api from "../../services/api";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (date) =>
  date
    ? new Date(
        `${String(date).split("T")[0]}T00:00:00`
      ).toLocaleDateString("en-IN")
    : "-";

const getPaymentDate = (payment) =>
  String(
    payment.paidAt || payment.paymentDate || ""
  ).split("T")[0];

const getMethodLabel = (method) => {
  const labels = {
    CASH: "Cash",
    UPI: "UPI",
    BANK_TRANSFER: "Bank Transfer",
    RAZORPAY_TEST: "Razorpay (Test)",
  };

  return labels[method] || method || "-";
};

const getStatusLabel = (status) => {
  if (status === "PAID") return "Paid";
  if (status === "TEST_SUCCESS") return "Test Success";

  return status || "Unknown";
};

const getStatusColor = (status) => {
  if (status === "PAID") return "success";
  if (status === "TEST_SUCCESS") return "info";
  if (status === "PENDING") return "warning";

  return "default";
};

const paperStyle = {
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 3,
  boxShadow: "none",
  minWidth: 0,
};

// Compact Summary Card
function SummaryCard({ title, value, icon, color, subtitle }) {
  return (
    <Paper
      sx={{
        ...paperStyle,
        p: { xs: 1.5, sm: 2.5 },
        height: "100%",
        boxSizing: "border-box",
        transition: "0.25s",
        "&:hover": {
          boxShadow: 2,
        },
      }}
    >
      <Box
        sx={{
          width: { xs: 34, sm: 42 },
          height: { xs: 34, sm: 42 },
          borderRadius: 2,
          bgcolor: `${color}15`,
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 1.5,
          "& svg": {
            fontSize: { xs: 19, sm: 23 },
          },
        }}
      >
        {icon}
      </Box>

      <Typography
        color="text.secondary"
        sx={{
          fontSize: { xs: 11.5, sm: 13 },
          fontWeight: 500,
        }}
      >
        {title}
      </Typography>

      <Typography
        fontWeight={800}
        color={color}
        sx={{
          fontSize: { xs: "1.15rem", sm: "1.65rem" },
          mt: 0.5,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>

      <Typography
        color="text.secondary"
        sx={{
          fontSize: { xs: 10, sm: 12 },
          mt: 0.5,
        }}
      >
        {subtitle}
      </Typography>
    </Paper>
  );
}

// Mobile Payment Transaction Card
function PaymentCard({ payment }) {
  return (
    <Paper
      sx={{
        ...paperStyle,
        p: 2,
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        spacing={1}
      >
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              bgcolor: "action.hover",
              color: "success.main",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ReceiptLongIcon fontSize="small" />
          </Box>

          <Box>
            <Typography fontWeight={700} variant="body2">
              Payment #{payment.id}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {formatDate(getPaymentDate(payment))}
            </Typography>
          </Box>
        </Stack>

        <Typography
          fontWeight={800}
          color={
            payment.paymentStatus === "PAID"
              ? "success.main"
              : "info.main"
          }
          sx={{
            fontSize: "1rem",
            textAlign: "right",
          }}
        >
          {formatCurrency(payment.totalAmount)}
        </Typography>
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            From Date
          </Typography>

          <Typography variant="body2" fontWeight={600}>
            {formatDate(payment.fromDate)}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary">
            To Date
          </Typography>

          <Typography variant="body2" fontWeight={600}>
            {formatDate(payment.toDate)}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary">
            Method
          </Typography>

          <Typography variant="body2" fontWeight={600}>
            {getMethodLabel(payment.paymentMethod)}
          </Typography>
        </Box>

        <Box>
          <Typography
            variant="caption"
            display="block"
            color="text.secondary"
          >
            Status
          </Typography>

          <Chip
            size="small"
            label={getStatusLabel(payment.paymentStatus)}
            color={getStatusColor(payment.paymentStatus)}
            sx={{ mt: 0.5 }}
          />
        </Box>
      </Box>

      <Box
        sx={{
          mt: 1.5,
          p: 1,
          bgcolor: "action.hover",
          borderRadius: 1.5,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Transaction Reference
        </Typography>

        <Typography
          variant="body2"
          sx={{
            fontFamily: "monospace",
            fontSize: 11,
            overflowWrap: "anywhere",
          }}
        >
          {payment.transactionReference || "-"}
        </Typography>
      </Box>
    </Paper>
  );
}

export default function FarmerPayments() {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("md")
  );

  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");

  const [searchText, setSearchText] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [mobilePage, setMobilePage] = useState(1);

  const mobilePageSize = 5;

  // Load Payments
  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardResponse, paymentResponse] =
        await Promise.all([
          api.get("/farmer-portal/dashboard"),
          api.get("/farmer-portal/payment-history"),
        ]);

      setDashboard(dashboardResponse.data);

      setPayments(
        Array.isArray(paymentResponse.data)
          ? paymentResponse.data
          : []
      );

      setMobilePage(1);
    } catch (err) {
      console.error("Payment loading error:", err);

      setDashboard(null);
      setPayments([]);
      setError("Unable to load payment details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    setMobilePage(1);
  }, [
    fromDate,
    toDate,
    paymentMethod,
    paymentStatus,
    searchText,
  ]);

  const invalidDateRange =
    fromDate && toDate && fromDate > toDate;

  const availableMethods = [
    ...new Set(
      payments
        .map((payment) => payment.paymentMethod)
        .filter(Boolean)
    ),
  ];

  const availableStatuses = [
    ...new Set(
      payments
        .map((payment) => payment.paymentStatus)
        .filter(Boolean)
    ),
  ];

  // Apply Filters
  const filteredPayments = invalidDateRange
    ? []
    : payments.filter((payment) => {
        const date = getPaymentDate(payment);

        const matchesFrom =
          !fromDate || (date && date >= fromDate);

        const matchesTo =
          !toDate || (date && date <= toDate);

        const matchesMethod =
          paymentMethod === "ALL" ||
          payment.paymentMethod === paymentMethod;

        const matchesStatus =
          paymentStatus === "ALL" ||
          payment.paymentStatus === paymentStatus;

        const matchesSearch = String(
          payment.transactionReference || ""
        )
          .toLowerCase()
          .includes(searchText.trim().toLowerCase());

        return (
          matchesFrom &&
          matchesTo &&
          matchesMethod &&
          matchesStatus &&
          matchesSearch
        );
      });

  const mobilePayments = filteredPayments.slice(
    (mobilePage - 1) * mobilePageSize,
    mobilePage * mobilePageSize
  );

  // Dashboard Totals
  const totalEarnings = Number(
    dashboard?.totalEarnings || 0
  );

  const paidAmount = Number(
    dashboard?.paidAmount || 0
  );

  const pendingBalance = Number(
    dashboard?.pendingBalance || 0
  );

  const testPaidAmount = Number(
    dashboard?.testPaidAmount || 0
  );

  const filteredActualPaid = filteredPayments
    .filter(
      (payment) => payment.paymentStatus === "PAID"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.totalAmount || 0),
      0
    );

  const filteredTestPaid = filteredPayments
    .filter(
      (payment) =>
        payment.paymentStatus === "TEST_SUCCESS" &&
        payment.paymentMethod === "RAZORPAY_TEST"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.totalAmount || 0),
      0
    );

  const paidPercentage =
    totalEarnings > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (paidAmount / totalEarnings) * 100
          )
        )
      : 0;

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setPaymentMethod("ALL");
    setPaymentStatus("ALL");
    setSearchText("");
    setMobilePage(1);
  };

  const activeFilters = [
    fromDate,
    toDate,
    paymentMethod !== "ALL",
    paymentStatus !== "ALL",
    searchText.trim(),
  ].filter(Boolean).length;

  // CSV Export
  const exportCSV = () => {
    if (!filteredPayments.length) return;

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Payment ID",
      "From Date",
      "To Date",
      "Payment Date",
      "Amount",
      "Payment Method",
      "Status",
      "Transaction Reference",
      "Real Money Transferred",
    ];

    const rows = filteredPayments.map((payment) => [
      payment.id,
      payment.fromDate,
      payment.toDate,
      getPaymentDate(payment),
      payment.totalAmount,
      getMethodLabel(payment.paymentMethod),
      getStatusLabel(payment.paymentStatus),
      payment.transactionReference,
      payment.paymentStatus === "PAID"
        ? "Recorded as paid"
        : payment.paymentStatus === "TEST_SUCCESS"
        ? "No - Test Transaction"
        : "Not confirmed",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "DairyFlow_Payment_History.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Desktop Table Columns
  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 70,
    },
    {
      field: "fromDate",
      headerName: "From Date",
      minWidth: 110,
      flex: 1,
      renderCell: ({ row }) => formatDate(row.fromDate),
    },
    {
      field: "toDate",
      headerName: "To Date",
      minWidth: 110,
      flex: 1,
      renderCell: ({ row }) => formatDate(row.toDate),
    },
    {
      field: "paymentDate",
      headerName: "Payment Date",
      minWidth: 120,
      flex: 1,
      sortable: false,
      renderCell: ({ row }) =>
        formatDate(getPaymentDate(row)),
    },
    {
      field: "totalAmount",
      headerName: "Amount",
      minWidth: 120,
      flex: 1,
      type: "number",
      renderCell: ({ row }) => (
        <Typography
          fontWeight={700}
          variant="body2"
          color={
            row.paymentStatus === "PAID"
              ? "success.main"
              : "info.main"
          }
        >
          {formatCurrency(row.totalAmount)}
        </Typography>
      ),
    },
    {
      field: "paymentMethod",
      headerName: "Method",
      minWidth: 140,
      flex: 1,
      renderCell: ({ row }) => (
        <Chip
          label={getMethodLabel(row.paymentMethod)}
          size="small"
          variant="outlined"
          color={
            row.paymentMethod === "RAZORPAY_TEST"
              ? "info"
              : "primary"
          }
        />
      ),
    },
    {
      field: "paymentStatus",
      headerName: "Status",
      minWidth: 120,
      flex: 1,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          label={getStatusLabel(row.paymentStatus)}
          color={getStatusColor(row.paymentStatus)}
        />
      ),
    },
    {
      field: "transactionReference",
      headerName: "Reference",
      minWidth: 180,
      flex: 1.5,
      renderCell: ({ row }) => (
        <Typography
          variant="caption"
          title={row.transactionReference || ""}
          sx={{
            fontFamily: "monospace",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {row.transactionReference || "-"}
        </Typography>
      ),
    },
  ];

  return (
    <FarmerLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        <Stack spacing={{ xs: 2, md: 3 }}>
          {/* Page Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.5}
          >
            <Box>
              <Typography
                fontWeight={800}
                sx={{
                  fontSize: {
                    xs: "1.45rem",
                    sm: "1.9rem",
                  },
                }}
              >
                Payment History
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Manage your earnings and payment records.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadPayments}
                disabled={loading}
                sx={{
                  flex: { xs: 1, sm: "none" },
                  textTransform: "none",
                  borderRadius: 2,
                  py: 1,
                }}
              >
                Refresh
              </Button>

              <Button
                variant="contained"
                color="success"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={exportCSV}
                disabled={
                  loading ||
                  !!error ||
                  !filteredPayments.length
                }
                sx={{
                  flex: { xs: 1, sm: "none" },
                  textTransform: "none",
                  borderRadius: 2,
                  py: 1,
                }}
              >
                Export CSV
              </Button>
            </Stack>
          </Stack>

          {loading ? (
            <Box
              sx={{
                minHeight: "50vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircularProgress color="success" />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" onClick={loadPayments}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          ) : (
            <>
              {dashboard?.reconciliationRequired && (
                <Alert severity="warning">
                  Payment records require reconciliation.
                  Please contact the dairy administrator.
                </Alert>
              )}

              {/* Compact Summary Cards */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: { xs: 1.2, md: 2 },
                }}
              >
                <SummaryCard
                  title="Total Earnings"
                  value={formatCurrency(totalEarnings)}
                  color="#2563EB"
                  icon={<CurrencyRupeeIcon />}
                  subtitle="Lifetime earnings"
                />

                <SummaryCard
                  title="Actual Payments"
                  value={formatCurrency(paidAmount)}
                  color="#16A34A"
                  icon={<AccountBalanceWalletIcon />}
                  subtitle="Amount recorded as paid"
                />

                <SummaryCard
                  title="Pending Balance"
                  value={
                    dashboard?.reconciliationRequired
                      ? "Review required"
                      : formatCurrency(pendingBalance)
                  }
                  color="#D97706"
                  icon={<PendingActionsIcon />}
                  subtitle="Outstanding balance"
                />

                <SummaryCard
                  title="Test Payments"
                  value={formatCurrency(testPaidAmount)}
                  color="#9333EA"
                  icon={<ScienceIcon />}
                  subtitle="Razorpay test only"
                />
              </Box>

              {/* Payment Overview */}
              <Paper
                sx={{
                  ...paperStyle,
                  p: { xs: 2, md: 2.5 },
                }}
              >
                <Typography fontWeight={700} variant="subtitle1">
                  Payment Overview
                </Typography>

                {!dashboard?.reconciliationRequired && (
                  <Box sx={{ mt: 2 }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      spacing={1}
                      mb={1}
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(paidAmount)} paid
                      </Typography>

                      <Typography
                        variant="body2"
                        color="success.main"
                        fontWeight={700}
                      >
                        {paidPercentage.toFixed(1)}%
                      </Typography>
                    </Stack>

                    <LinearProgress
                      value={paidPercentage}
                      variant="determinate"
                      color="success"
                      sx={{
                        height: 8,
                        borderRadius: 5,
                      }}
                    />

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{ mt: 1.5 }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Total Earnings
                      </Typography>

                      <Typography variant="body2" fontWeight={700}>
                        {formatCurrency(totalEarnings)}
                      </Typography>
                    </Stack>
                  </Box>
                )}

                {testPaidAmount > 0 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Razorpay test transactions do not transfer
                    real money or reduce the actual pending balance.
                  </Alert>
                )}
              </Paper>

              {/* Payment Filters */}
              <Paper
                sx={{
                  ...paperStyle,
                  p: { xs: 1.5, md: 2.5 },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={1}
                >
                  <Typography fontWeight={700}>
                    Filter Payments
                  </Typography>

                  {isMobile && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setShowFilters(!showFilters)}
                      sx={{ textTransform: "none" }}
                    >
                      {showFilters ? "Hide Filters" : "Show Filters"}
                      {activeFilters > 0
                        ? ` (${activeFilters})`
                        : ""}
                    </Button>
                  )}
                </Stack>

                {(!isMobile || showFilters) && (
                  <>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "repeat(2, minmax(0, 1fr))",
                          lg: "repeat(4, minmax(0, 1fr))",
                        },
                        gap: 1.5,
                        mt: 2,
                      }}
                    >
                      <TextField
                        size="small"
                        label="From Date"
                        type="date"
                        fullWidth
                        value={fromDate}
                        onChange={(e) =>
                          setFromDate(e.target.value)
                        }
                        InputLabelProps={{ shrink: true }}
                      />

                      <TextField
                        size="small"
                        label="To Date"
                        type="date"
                        fullWidth
                        value={toDate}
                        onChange={(e) =>
                          setToDate(e.target.value)
                        }
                        InputLabelProps={{ shrink: true }}
                        error={!!invalidDateRange}
                      />

                      <TextField
                        select
                        size="small"
                        label="Method"
                        value={paymentMethod}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value)
                        }
                        fullWidth
                      >
                        <MenuItem value="ALL">
                          All Methods
                        </MenuItem>

                        {availableMethods.map((method) => (
                          <MenuItem key={method} value={method}>
                            {getMethodLabel(method)}
                          </MenuItem>
                        ))}
                      </TextField>

                      <TextField
                        select
                        size="small"
                        label="Status"
                        value={paymentStatus}
                        onChange={(e) =>
                          setPaymentStatus(e.target.value)
                        }
                        fullWidth
                      >
                        <MenuItem value="ALL">
                          All Status
                        </MenuItem>

                        {availableStatuses.map((status) => (
                          <MenuItem key={status} value={status}>
                            {getStatusLabel(status)}
                          </MenuItem>
                        ))}
                      </TextField>

                      <TextField
                        size="small"
                        label="Transaction Reference"
                        value={searchText}
                        onChange={(e) =>
                          setSearchText(e.target.value)
                        }
                        fullWidth
                        sx={{ gridColumn: "span 2" }}
                      />
                    </Box>

                    {invalidDateRange && (
                      <Alert severity="warning" sx={{ mt: 2 }}>
                        From Date cannot be after To Date.
                      </Alert>
                    )}

                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOffIcon />}
                      onClick={resetFilters}
                      sx={{
                        mt: 2,
                        textTransform: "none",
                      }}
                    >
                      Reset Filters
                    </Button>
                  </>
                )}
              </Paper>

              {/* Payment Transactions */}
              <Paper
                sx={{
                  ...paperStyle,
                  p: { xs: 1.5, md: 2.5 },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={1}
                  mb={2}
                >
                  <Typography
                    fontWeight={700}
                    sx={{
                      fontSize: {
                        xs: "0.95rem",
                        md: "1.1rem",
                      },
                    }}
                  >
                    Payment Transactions
                  </Typography>

                  <Chip
                    label={`${filteredPayments.length} Records`}
                    size="small"
                    color="success"
                    variant="outlined"
                  />
                </Stack>

                {/* Filtered Payment Totals */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(2, minmax(0, 1fr))",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Actual Payments
                    </Typography>

                    <Typography
                      fontWeight={800}
                      color="success.main"
                      sx={{
                        fontSize: { xs: 16, md: 20 },
                        overflowWrap: "anywhere",
                      }}
                    >
                      {formatCurrency(filteredActualPaid)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Test Payments
                    </Typography>

                    <Typography
                      fontWeight={800}
                      color="info.main"
                      sx={{
                        fontSize: { xs: 16, md: 20 },
                        overflowWrap: "anywhere",
                      }}
                    >
                      {formatCurrency(filteredTestPaid)}
                    </Typography>
                  </Box>
                </Box>

                {/* Empty State */}
                {!filteredPayments.length ? (
                  <Box
                    sx={{
                      textAlign: "center",
                      py: 5,
                      color: "text.secondary",
                    }}
                  >
                    <ReceiptLongIcon
                      sx={{
                        fontSize: 45,
                        opacity: 0.5,
                        mb: 1,
                      }}
                    />

                    <Typography fontWeight={600}>
                      No payment records found
                    </Typography>

                    <Typography variant="body2" mt={0.5}>
                      Try changing or resetting the filters.
                    </Typography>
                  </Box>
                ) : isMobile ? (
                  <>
                    {/* Mobile Transaction Cards */}
                    <Stack spacing={1.5}>
                      {mobilePayments.map((payment) => (
                        <PaymentCard
                          key={payment.id}
                          payment={payment}
                        />
                      ))}
                    </Stack>

                    {filteredPayments.length > mobilePageSize && (
                      <Pagination
                        count={Math.ceil(
                          filteredPayments.length / mobilePageSize
                        )}
                        page={mobilePage}
                        onChange={(_, page) => setMobilePage(page)}
                        size="small"
                        color="primary"
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          mt: 2,
                        }}
                      />
                    )}
                  </>
                ) : (
                  /* Desktop DataGrid */
                  <Box sx={{ width: "100%", height: 480 }}>
                    <DataGrid
                      rows={filteredPayments}
                      columns={columns}
                      pageSizeOptions={[5, 10, 20, 50]}
                      initialState={{
                        pagination: {
                          paginationModel: {
                            pageSize: 10,
                          },
                        },
                      }}
                      disableRowSelectionOnClick
                      rowHeight={52}
                      sx={{
                        border: "none",
                        "& .MuiDataGrid-columnHeaderTitle": {
                          fontWeight: 700,
                        },
                        "& .MuiDataGrid-cell": {
                          display: "flex",
                          alignItems: "center",
                        },
                      }}
                    />
                  </Box>
                )}
              </Paper>
            </>
          )}
        </Stack>
      </Box>
    </FarmerLayout>
  );
}